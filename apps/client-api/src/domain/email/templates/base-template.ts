export class BaseEmailTemplate {
  static getHtmlTemplate(content: string, isKorean = false): string {
    const fontFamily = isKorean
      ? "'Malgun Gothic', '맑은 고딕', -apple-system, BlinkMacSystemFont, sans-serif"
      : "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

    return `
        <!DOCTYPE html>
        <html lang="${isKorean ? 'ko' : 'en'}">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: ${fontFamily};
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 40px 20px;
                    line-height: ${isKorean ? '1.7' : '1.6'};
                    color: #374151;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: #ffffff;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header {
                    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                    padding: 40px;
                    text-align: center;
                    color: white;
                }
                .header.verification {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                }
                .header.welcome {
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                }
                .header h1 {
                    font-size: 28px;
                    font-weight: 700;
                    margin-bottom: 8px;
                }
                .header p {
                    opacity: 0.9;
                    font-size: 16px;
                }
                .content {
                    padding: 40px;
                }
                .greeting {
                    font-size: 18px;
                    margin-bottom: 24px;
                    color: #1f2937;
                    font-weight: 600;
                }
                .message {
                    font-size: 16px;
                    margin-bottom: 32px;
                    color: #4b5563;
                }
                .button-container {
                    text-align: center;
                    margin: 40px 0;
                }
                .action-button {
                    display: inline-block;
                    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                    color: white !important;
                    text-decoration: none;
                    padding: 16px 32px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
                }
                .action-button:hover {
                    transform: translateY(-2px);
                    filter: brightness(110%);
                }
                .info-box {
                    background: #f8fafc;
                    border-left: 4px solid #3b82f6;
                    padding: 20px;
                    margin: 24px 0;
                    border-radius: 0 8px 8px 0;
                    font-size: 14px;
                }
                .footer {
                    background: #f9fafb;
                    padding: 30px 40px;
                    text-align: center;
                    border-top: 1px solid #e5e7eb;
                    color: #6b7280;
                    font-size: 14px;
                }
                .footer strong {
                    color: #374151;
                }
                @media (max-width: 600px) {
                    .container { margin: 0 10px; }
                    .header, .content, .footer { padding: 20px; }
                    .action-button { padding: 14px 24px; font-size: 14px; }
                }
            </style>
        </head>
        <body>
            ${content}
        </body>
        </html>
      `;
  }
}
