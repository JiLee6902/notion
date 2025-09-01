import { MigrationInterface, QueryRunner } from 'typeorm';

export class DevInit1756095070529 implements MigrationInterface {
  name = 'DevInit1756095070529';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article_tags" DROP CONSTRAINT "FK_f8c9234a4c4cb37806387f0c9e9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_67477b58f33a13db18262ca7f3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_AUTHOR_ARTICLE_AUTHOR_ID"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ddcd5daf1dc9fd01be7df0da14"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9010dfc4865485bbfb2f687240"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_203a8c4fee7f78bb4fb9d5d5bd"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_edfde7660397f036bcbeea5f16"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" RENAME COLUMN "search_vector" TO "author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" DROP COLUMN "delivery_addresses"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" DROP COLUMN "phone_national"`,
    );
    await queryRunner.query(`ALTER TABLE "author" DROP COLUMN "search_vector"`);
    await queryRunner.query(
      `ALTER TABLE "category_article" DROP COLUMN "search_vector"`,
    );
    await queryRunner.query(
      `ALTER TABLE "handbook_translation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "locations"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "pastime_and_passion"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "occupation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "one_pick_from_the_collection"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "horological_hot_take"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_customer_shipping_info" DROP COLUMN "phone_national"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_customer_contact_info" DROP COLUMN "phone_national"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "delivery_address" json`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."customer_role_enum" AS ENUM('USER', 'AUTHOR')`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "role" "public"."customer_role_enum" NOT NULL DEFAULT 'USER'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."customer_status_enum" AS ENUM('ACTIVE', 'DELETED', 'PERMANENTLY_DELETED', 'WITHDRAWN')`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "status" "public"."customer_status_enum" NOT NULL DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" ADD "locations" json`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" ADD "occupation" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" ADD "pastime_and_passion" json`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" ADD "search_vector" tsvector`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD "wrist_circumference" numeric`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD "preferred_case_size" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD "wrist_circumference_unit" character varying NOT NULL DEFAULT 'cm'`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD "favorite_eras_of_watch_making" jsonb`,
    );
    await queryRunner.query(`ALTER TABLE "author" ADD "favorite_styles" jsonb`);
    await queryRunner.query(
      `ALTER TABLE "category_article_translation" ADD "search_vector" tsvector`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "receiver_email" character varying(256)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "tracking_number" character varying(256)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "label_url" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "payment_method" character varying(50)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "customer_email" character varying(256)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "customer_phone" character varying(20)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "payload_hash" character varying(256)`,
    );
    await queryRunner.query(`ALTER TABLE "order" ADD "metadata" text`);
    await queryRunner.query(
      `ALTER TABLE "order" ADD "payment_link" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "payment_link_expires_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "other_duties_and_taxes" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD "other_duties_and_taxes_currency" character varying(50)`,
    );
    await queryRunner.query(`ALTER TABLE "product" ADD "frame_size" jsonb`);
    await queryRunner.query(`ALTER TABLE "product" ADD "no_frame_size" jsonb`);
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "avatar_url" character varying(100)`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "wrist_circumference_unit" character varying NOT NULL DEFAULT 'cm'`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP CONSTRAINT "FK_48fe8415cca3274256fd106564c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ALTER COLUMN "customer_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" DROP COLUMN "author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" ADD "author_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "glossary_translation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "glossary_translation" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "action"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "action" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "city_name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "city_name" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "thumbnail_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "title" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "thumbnail_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "title" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "thumbnail_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "title" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "thumbnail_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "title" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "thumbnail_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "location_of_headquarters"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "location_of_headquarters" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "year" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "parent_company"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "parent_company" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "language"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "language" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "name" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "price_currency"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "price_currency" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_name" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_phonetic_pronunciation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_phonetic_pronunciation" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_ipa_pronunciation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_ipa_pronunciation" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_what_the_name_means"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_what_the_name_means" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_also_known_as"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_also_known_as" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_founders"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_founders" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_founded"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_founded" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_currently_based_in"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_currently_based_in" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_years_of_existence"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_years_of_existence" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_watches_made_in"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_watches_made_in" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_status"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_status" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_owner_or_parent_company"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_owner_or_parent_company" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_previous_owner"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_previous_owner" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_introduction"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_introduction" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "further_history"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "further_history" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile" ADD "thumbnail_url" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ALTER COLUMN "wrist_circumference" TYPE numeric(20,2)`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_59f21804fca60dd05e4056dea9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" ADD "title" character varying(10000)`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository" DROP COLUMN "url_thumbnail"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository" ADD "url_thumbnail" text array`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_AUTHOR_ARTICLE_AUTHOR_ID" ON "author_article" ("author_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a87930993909583d199915834f" ON "author_article" ("author_id", "article_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_59f21804fca60dd05e4056dea9" ON "repository_translation" ("title") `,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD CONSTRAINT "FK_48fe8415cca3274256fd106564c" FOREIGN KEY ("customer_id") REFERENCES "customer"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" ADD CONSTRAINT "FK_26fad6d1c3ac16fa1c475f811ed" FOREIGN KEY ("author_id") REFERENCES "author"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_tags" ADD CONSTRAINT "FK_f8c9234a4c4cb37806387f0c9e9" FOREIGN KEY ("article_id") REFERENCES "article_translation"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article_tags" DROP CONSTRAINT "FK_f8c9234a4c4cb37806387f0c9e9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" DROP CONSTRAINT "FK_26fad6d1c3ac16fa1c475f811ed"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP CONSTRAINT "FK_48fe8415cca3274256fd106564c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_59f21804fca60dd05e4056dea9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a87930993909583d199915834f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_AUTHOR_ARTICLE_AUTHOR_ID"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository" DROP COLUMN "url_thumbnail"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository" ADD "url_thumbnail" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" ADD "title" character varying(100)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_59f21804fca60dd05e4056dea9" ON "repository_translation" ("title") `,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ALTER COLUMN "wrist_circumference" TYPE numeric(5,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "further_history"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "further_history" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_introduction"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_introduction" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_previous_owner"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_previous_owner" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_owner_or_parent_company"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_owner_or_parent_company" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_status"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_status" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_watches_made_in"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_watches_made_in" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_years_of_existence"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_years_of_existence" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_currently_based_in"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_currently_based_in" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_founded"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_founded" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_founders"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_founders" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_also_known_as"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_also_known_as" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_what_the_name_means"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_what_the_name_means" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_ipa_pronunciation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_ipa_pronunciation" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_phonetic_pronunciation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_phonetic_pronunciation" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "company_name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "company_name" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "price_currency"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "price_currency" character varying(50)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "name" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "language"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "language" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "parent_company"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "parent_company" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "year" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" DROP COLUMN "location_of_headquarters"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "location_of_headquarters" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_specialies_and_characteristic" ADD "title" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_owner" ADD "title" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_noteworthy_creation" ADD "title" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" DROP COLUMN "title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_associated_organization" ADD "title" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "thumbnail_url" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "city_name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "city_name" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" DROP COLUMN "action"`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation_wappen" ADD "action" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "glossary_translation" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "glossary_translation" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" DROP COLUMN "author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" ADD "author_id" tsvector`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ALTER COLUMN "customer_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD CONSTRAINT "FK_48fe8415cca3274256fd106564c" FOREIGN KEY ("customer_id") REFERENCES "customer"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "wrist_circumference_unit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" DROP COLUMN "avatar_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" DROP COLUMN "no_frame_size"`,
    );
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "frame_size"`);
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "other_duties_and_taxes_currency"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "other_duties_and_taxes"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "payment_link_expires_at"`,
    );
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "payment_link"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "metadata"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "payload_hash"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "customer_phone"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "customer_email"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "payment_method"`);
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "label_url"`);
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "tracking_number"`,
    );
    await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "receiver_email"`);
    await queryRunner.query(
      `ALTER TABLE "category_article_translation" DROP COLUMN "search_vector"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP COLUMN "favorite_styles"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP COLUMN "favorite_eras_of_watch_making"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP COLUMN "wrist_circumference_unit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP COLUMN "preferred_case_size"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" DROP COLUMN "wrist_circumference"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" DROP COLUMN "search_vector"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" DROP COLUMN "pastime_and_passion"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" DROP COLUMN "occupation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article_translation" DROP COLUMN "locations"`,
    );
    await queryRunner.query(`ALTER TABLE "customer" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE "public"."customer_status_enum"`);
    await queryRunner.query(`ALTER TABLE "customer" DROP COLUMN "role"`);
    await queryRunner.query(`DROP TYPE "public"."customer_role_enum"`);
    await queryRunner.query(
      `ALTER TABLE "customer" DROP COLUMN "delivery_address"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_customer_contact_info" ADD "phone_national" character varying(20)`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_customer_shipping_info" ADD "phone_national" character varying(20)`,
    );
    await queryRunner.query(
      `ALTER TABLE "repository_translation" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "horological_hot_take" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "one_pick_from_the_collection" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "occupation" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "pastime_and_passion" json`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_public_info" ADD "locations" json`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_translation" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "handbook_translation" ADD "description" character varying(500)`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_article" ADD "search_vector" tsvector`,
    );
    await queryRunner.query(
      `ALTER TABLE "author" ADD "search_vector" tsvector`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "phone_national" character varying(100)`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer" ADD "delivery_addresses" json`,
    );
    await queryRunner.query(
      `ALTER TABLE "author_article" RENAME COLUMN "author_id" TO "search_vector"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_edfde7660397f036bcbeea5f16" ON "profile_translation" ("description") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_203a8c4fee7f78bb4fb9d5d5bd" ON "handbook_translation" ("description") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9010dfc4865485bbfb2f687240" ON "glossary_translation" ("description") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_ddcd5daf1dc9fd01be7df0da14" ON "author_article" ("article_id", "search_vector") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_AUTHOR_ARTICLE_AUTHOR_ID" ON "author_article" ("search_vector") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_67477b58f33a13db18262ca7f3" ON "customer" ("phone_national") `,
    );
    await queryRunner.query(
      `ALTER TABLE "article_tags" ADD CONSTRAINT "FK_f8c9234a4c4cb37806387f0c9e9" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
