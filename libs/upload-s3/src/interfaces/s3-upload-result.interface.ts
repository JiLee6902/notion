/**
 * Interface defining the result of an S3 upload operation
 */
export interface S3UploadResult {
  /**
   * The direct S3 URL of the uploaded file
   */
  s3Url: string;

  /**
   * The CloudFront URL of the uploaded file (if CloudFront is configured)
   */
  cloudFrontUrl: string;

  /**
   * The S3 key (path) of the uploaded file
   */
  key: string;

  /**
   * The MIME type of the uploaded file
   */
  mimetype: string;

  /**
   * The size of the uploaded file in bytes
   */
  size: number;

  /**
   * The original name of the uploaded file
   */
  originalName: string;
}
