import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: 'jaydon.schaefer73@ethereal.email',
    pass: 'up7mJUy3JB6jxNM97Y'
  }
});

const from = process.env.MAIL_FROM; 

export const sendActivationEmail = async ({ to, activationLink }) => {
  return transporter.sendMail({
    from,
    to,
    subject: 'Activate your account',
    html: `<p><a href="${activationLink}">Activate Account</a></p>`,
  });
};

export const sendResetPasswordEmail = async ({ to, username, resetLink }) => {
  return transporter.sendMail({
    from,
    to,
    subject: 'Reset your password',
    html: `
      <p><a href="${resetLink}">Reset Password</a></p>
    `,
  });
};