const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // Sử dụng Gmail làm service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Hàm gửi OTP để xác thực tài khoản
 */
const sendVerificationEmail = async (toEmail, otpCode) => {
  try {
    const mailOptions = {
      from: `"TrustBid Auction" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: 'Xác thực tài khoản TrustBid của bạn',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #2D3748; text-align: center;">Chào mừng đến với TrustBid!</h2>
          <p style="color: #4A5568; font-size: 16px;">Để hoàn tất quá trình đăng ký, vui lòng sử dụng mã OTP dưới đây để xác thực email của bạn:</p>
          <div style="background-color: #F7FAFC; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
            <h1 style="color: #3182CE; margin: 0; letter-spacing: 5px;">${otpCode}</h1>
          </div>
          <p style="color: #718096; font-size: 14px;">Mã này sẽ hết hạn trong vòng 10 phút.</p>
          <p style="color: #718096; font-size: 14px;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email xác thực đã được gửi đến: ${toEmail} - Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('🔥 Lỗi khi gửi email xác thực:', error);
    return false;
  }
};

/**
 * Hàm gửi OTP để đặt lại mật khẩu (Forgot Password)
 */
const sendResetPasswordEmail = async (toEmail, otpCode) => {
  try {
    const mailOptions = {
      from: `"TrustBid Support" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: 'Yêu cầu đặt lại mật khẩu TrustBid',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #2D3748; text-align: center;">Yêu cầu đặt lại mật khẩu</h2>
          <p style="color: #4A5568; font-size: 16px;">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản TrustBid của bạn. Vui lòng sử dụng mã OTP dưới đây để tạo mật khẩu mới:</p>
          <div style="background-color: #F7FAFC; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
            <h1 style="color: #E53E3E; margin: 0; letter-spacing: 5px;">${otpCode}</h1>
          </div>
          <p style="color: #718096; font-size: 14px;">Mã này sẽ hết hạn trong vòng 10 phút.</p>
          <p style="color: #718096; font-size: 14px;">Nếu bạn không yêu cầu đặt lại mật khẩu, tài khoản của bạn vẫn an toàn và bạn có thể bỏ qua email này.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email đặt lại mật khẩu đã được gửi đến: ${toEmail} - Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('🔥 Lỗi khi gửi email đặt lại mật khẩu:', error);
    return false;
  }
};

module.exports = {
  sendVerificationEmail,
  sendResetPasswordEmail
};
