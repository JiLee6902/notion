import { NotFoundException } from '@nestjs/common';
import { QueryRunner } from 'typeorm';

export class EntityUpdateHelper {
  static async updateEntityWithTranslation(
    queryRunner: QueryRunner,
    config: {
      entity: { class: any; id: string; data: any };
      translations?: { class: any; data: Record<string, any> };
      childrenEntity?: { class: any; translationClass?: any; data: any[] };
    },
  ) {
    const { entity, translations, childrenEntity } = config;

    if (Object.keys(entity.data).length > 0) {
      const result = await queryRunner.manager.update(
        entity.class,
        entity.id,
        entity.data,
      );
      if (result.affected === 0) {
        throw new NotFoundException(`${entity.class} cannot update`);
      }
    }

    if (translations) {
      await Promise.all(
        Object.entries(translations.data).map(async ([lang, data]) => {
          const parentField = this.getParentFieldName(
            translations.class,
            entity.class,
            queryRunner,
          );

          const existing = await queryRunner.manager.findOne(
            translations.class,
            {
              where: {
                [parentField]: { id: entity.id },
                language: lang,
              },
            },
          );

          if (existing) {
            await queryRunner.manager.update(
              translations.class,
              (existing as InstanceType<typeof translations.class>).id,
              data,
            );
          } else {
            await queryRunner.manager.save(translations.class, {
              ...data,
              [parentField]: { id: entity.id },
              language: lang,
            });
          }
        }),
      );
    }

    if (childrenEntity && childrenEntity.data.length > 0) {
      const parentField = this.toCamelCase(entity.class.name);
      const childField = this.toCamelCase(childrenEntity.class.name);
      await queryRunner.manager.delete(childrenEntity.class, {
        [parentField]: { id: entity.id },
      });

      for (const data of childrenEntity.data) {
        const { translations: childTranslation, ...childFields } = data;

        const savedChild = (await queryRunner.manager.save<
          InstanceType<typeof childrenEntity.class>
        >(childrenEntity.class, {
          ...childFields,
          [parentField]: {
            id: entity.id,
          },
        })) as InstanceType<typeof childrenEntity.class>;

        if (childTranslation && childrenEntity.translationClass) {
          await Promise.all(
            Object.entries(childTranslation).map(([lang, data]) => {
              queryRunner.manager.save(childrenEntity.translationClass, {
                ...(data as Partial<
                  (typeof childrenEntity)['translationClass']
                >),
                language: lang as string,
                [childField]: {
                  id: savedChild.id,
                },
              });
            }),
          );
        }
      }
    }
  }

  private static getParentFieldName(
    translationClass: any,
    parentClass: any,
    queryRunner: QueryRunner,
  ): string {
    const metadata =
      queryRunner.manager.connection.getMetadata(translationClass);

    const parentRelation = metadata.relations.find(
      (relation) => relation.type === parentClass,
    );

    if (parentRelation) {
      return parentRelation.propertyName;
    }

    return this.toCamelCase(parentClass.name);
  }

  private static toCamelCase(str): string {
    if (!str) return str;
    return (str.charAt(0).toLowerCase() + str.slice(1)).toString();
  }
}
