export class ForgotPasswordEmailTemplate {
  static getBodyTemplate(translations, language: string): string {
    const {
      greeting,
      message,
      buttonText,
      buttonUrl,
      securityNote,
      ignoreText,
      footer,
      automated,
    } = translations;

    return `
        <div class="container">
            <div class="header">
                <h1>🔐 ${language === 'ko' ? '비밀번호 재설정' : 'Password Reset'}</h1>
                <p>${language === 'ko' ? '안전한 비밀번호 재설정' : 'Secure password reset request'}</p>
            </div>
            
            <div class="content">
                <div class="greeting">${greeting}</div>
                <div class="message">${message}</div>
                
                <div class="button-container">
                    <a href="${buttonUrl}" class="action-button" style="color: white !important;">
                        ${buttonText}
                    </a>
                </div>
                
                <div class="info-box">
                    <strong>⏱️ ${securityNote}</strong>
                </div>
                
                <div class="message">${ignoreText}</div>
            </div>
            
            <div class="footer">
                <p>${footer}</p>
                <p style="margin-top: 16px;">${automated}</p>
            </div>
        </div>
      `;
  }
}
