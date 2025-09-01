import { ApiProperty } from '@nestjs/swagger';
import { RequestPaging } from '@watch/common';
import {
  ArticleComment,
  ArticleCommentMention,
  Customer,
} from '@watch/database';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { DeepPartial } from 'typeorm';

const formatDate = (date: Date) => {
  return date
    .toLocaleString('sv-SE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(' ', 'T')
    .replace('T', ' ');
};

export class FilterArticleCommentDto extends RequestPaging {
  @ApiProperty({
    description: 'Optional parent comment ID (if reply)',
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  parentCommentIds?: string[];
}

export class ArticleCommentWithLikeAndTotalReplies extends ArticleComment {
  isLiked: boolean;
  totalReplies: number;
}

export class MentionedUserDto {
  @ApiProperty({ example: '@hau' })
  @IsNotEmpty()
  @IsString()
  mentionText: string;

  @ApiProperty({ example: 'hau' })
  @IsNotEmpty()
  @IsString()
  username: string;

  mapToCreateCommentMention(
    customerId: string,
    commentId: string,
  ): DeepPartial<ArticleCommentMention> {
    return {
      customer: { id: customerId },
      mentionText: this.mentionText,
      comment: { id: commentId },
    };
  }
}

export class CreateArticleCommentDto {
  @ApiProperty({ description: 'Article ID to comment on' })
  @IsNotEmpty()
  @IsUUID()
  articleId: string;

  @ApiProperty({ description: 'Content of the comment' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Optional parent comment ID (if reply)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentCommentId?: string;

  @ApiProperty({
    description: 'List of mentioned users with their original @mention text',
    required: false,
    type: [MentionedUserDto],
    example: [
      { mentionText: '@FE', username: 'FE' },
      { mentionText: '@BE', username: 'BE' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MentionedUserDto)
  mentionedUsers?: MentionedUserDto[];

  mapToCreateEntity(
    customerId: string,
    mestionCustomers: Customer[],
  ): DeepPartial<ArticleComment> {
    return {
      content: this.content,
      article: { id: this.articleId },
      customer: { id: customerId },
      createdBy: customerId,
      updatedBy: customerId,
      parentComment: this.parentCommentId
        ? { id: this.parentCommentId }
        : undefined,
    };
  }
}

export class ParentCommentDto {
  @ApiProperty({ example: 'parent-comment-id' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: 'This is a parent comment' })
  @IsString()
  content: string;

  static fromEntity(comment: ArticleComment): ParentCommentDto {
    const dto = new ParentCommentDto();
    dto.id = comment.id;
    dto.content = comment.content;
    return dto;
  }
}

export class MentioResponseDto {
  id: string;
  mentionText: string;
  customerId: string;
  customerUsername: string;
  customerAvatarUrl: string;

  static fromEntity(mention: ArticleCommentMention): MentioResponseDto {
    const dto = new MentioResponseDto();
    dto.id = mention.id;
    dto.mentionText = mention.mentionText;
    dto.customerId = mention.customer?.id;
    dto.customerUsername = mention.customer?.username;
    dto.customerAvatarUrl = mention.customer?.avatarUrl;
    return dto;
  }
}
export class ArticleCommentResponseDto {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerId: string;
  customerUsername: string;
  customerAvatarUrl: string;
  content: string;
  totalLikes: number;
  replies?: ArticleCommentResponseDto[];
  isLiked: boolean;
  totalReplies: number;
  mentions?: MentioResponseDto[];
  parentComment?: ParentCommentDto;

  constructor(
    articleComment: ArticleCommentWithLikeAndTotalReplies,
    isLiked = false,
    replies: ArticleCommentWithLikeAndTotalReplies[],
  ) {
    this.id = articleComment.id;
    this.createdAt = formatDate(articleComment.createdAt);
    this.updatedAt = formatDate(articleComment.updatedAt);
    this.customerId = articleComment.customer.id;
    this.customerUsername = articleComment.customer.username;
    this.customerAvatarUrl = articleComment.customer.avatarUrl;
    this.content = articleComment.content;
    this.totalLikes = articleComment.totalLikes;
    this.isLiked = isLiked;
    this.totalReplies = articleComment.totalReplies || 0;
    this.parentComment =
      articleComment.parentComment &&
      ParentCommentDto.fromEntity(articleComment.parentComment);

    this.mentions =
      articleComment.mentions?.map((m) => MentioResponseDto.fromEntity(m)) ||
      [];

    this.replies = replies.map(
      (reply) => new ArticleCommentResponseDto(reply, isLiked, []),
    );
  }
}

export class ArticleCommentCreateResponseDto {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerId: string;
  customerUsername: string;
  customerAvatarUrl: string;
  content: string;

  constructor(articleComment: ArticleComment) {
    this.id = articleComment.id;
    this.createdAt = formatDate(articleComment.createdAt);
    this.updatedAt = formatDate(articleComment.updatedAt);
    this.customerId = articleComment.customer.id;
    this.customerUsername = articleComment.customer.username;
    this.customerAvatarUrl = articleComment.customer.avatarUrl;
    this.content = articleComment.content;
  }
}

export class ArticleCommentMapper {
  static toListReponse(
    comments: ArticleCommentWithLikeAndTotalReplies[],
    replies: ArticleCommentWithLikeAndTotalReplies[],
  ): ArticleCommentResponseDto[] {
    const replyMap: Record<string, ArticleCommentWithLikeAndTotalReplies[]> =
      {};

    replies.forEach((reply) => {
      const parent = reply.parentComment;
      if (!parent || !parent.id) return;
      const parentId = parent.id;

      if (!replyMap[parentId]) replyMap[parentId] = [];
      replyMap[parentId].push(reply);
    });

    return comments.map((comment) => {
      return new ArticleCommentResponseDto(
        comment,
        comment.isLiked,
        replyMap[comment.id] || [],
      );
    });
  }

  static toCreateDtoResponse(
    comment: ArticleComment,
  ): ArticleCommentCreateResponseDto {
    return new ArticleCommentCreateResponseDto({ ...comment });
  }
}
