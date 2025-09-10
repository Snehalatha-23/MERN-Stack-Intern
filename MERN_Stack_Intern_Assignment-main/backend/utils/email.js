const nodemailer = require('nodemailer');

/**
 * Email utility service for sending verification and password reset emails
 */
class EmailService {
    constructor() {
        this.transporter = null;
        this.isConfigured = false;
        this.initializeTransporter();
    }

    /**
     * Initialize nodemailer transporter
     */
    initializeTransporter() {
        try {
            // Check if email configuration is provided
            if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
                console.warn('⚠️  Email configuration missing. Email features will be disabled.');
                return;
            }

            // Create transporter using nodemailer.createTransport
            this.transporter = nodemailer.createTransport({
                host: process.env.EMAIL_HOST,
                port: parseInt(process.env.EMAIL_PORT) || 587,
                secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                },
                tls: {
                    rejectUnauthorized: false
                }
            });

            this.isConfigured = true;
            console.log('📧 Email service configured successfully');

            // Verify connection configuration
            this.verifyConnection();

        } catch (error) {
            console.error('❌ Email service initialization failed:', error.message);
            this.isConfigured = false;
        }
    }

    /**
     * Verify email connection
     */
    async verifyConnection() {
        if (!this.transporter) return false;

        try {
            await this.transporter.verify();
            console.log('✅ Email server connection verified');
            return true;
        } catch (error) {
            console.error('❌ Email server connection failed:', error.message);
            this.isConfigured = false;
            return false;
        }
    }

    /**
     * Send email verification message
     */
    async sendVerificationEmail(user, verificationToken) {
        if (!this.isConfigured) {
            console.log('📧 Email not configured. Verification email not sent.');
            // In development, log the verification link
            if (process.env.NODE_ENV === 'development') {
                const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
                console.log(`🔗 Verification URL for ${user.email}: ${verificationUrl}`);
            }
            return { success: false, message: 'Email service not configured' };
        }

        try {
            const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

            const mailOptions = {
                from: {
                    name: 'MERN Intern Assignment',
                    address: process.env.EMAIL_FROM || process.env.EMAIL_USER
                },
                to: user.email,
                subject: 'Verify Your Email Address',
                html: this.getVerificationEmailTemplate(user.name, verificationUrl),
                text: `
                    Hi ${user.name},
                    
                    Welcome to MERN Intern Assignment! Please verify your email address by clicking the link below:
                    
                    ${verificationUrl}
                    
                    This link will expire in 24 hours.
                    
                    If you didn't create an account, please ignore this email.
                    
                    Best regards,
                    MERN Intern Assignment Team
                `
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log(`📧 Verification email sent to ${user.email}:`, info.messageId);

            return {
                success: true,
                message: 'Verification email sent successfully',
                messageId: info.messageId
            };

        } catch (error) {
            console.error('❌ Error sending verification email:', error);
            return {
                success: false,
                message: 'Failed to send verification email',
                error: error.message
            };
        }
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(user, resetToken) {
        if (!this.isConfigured) {
            console.log('📧 Email not configured. Password reset email not sent.');
            // In development, log the reset link
            if (process.env.NODE_ENV === 'development') {
                const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
                console.log(`🔗 Password reset URL for ${user.email}: ${resetUrl}`);
            }
            return { success: false, message: 'Email service not configured' };
        }

        try {
            const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

            const mailOptions = {
                from: {
                    name: 'MERN Intern Assignment',
                    address: process.env.EMAIL_FROM || process.env.EMAIL_USER
                },
                to: user.email,
                subject: 'Password Reset Request',
                html: this.getPasswordResetEmailTemplate(user.name, resetUrl),
                text: `
                    Hi ${user.name},
                    
                    You have requested to reset your password for your MERN Intern Assignment account.
                    
                    Click the link below to reset your password:
                    ${resetUrl}
                    
                    This link will expire in 1 hour.
                    
                    If you didn't request this password reset, please ignore this email and your password will remain unchanged.
                    
                    Best regards,
                    MERN Intern Assignment Team
                `
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log(`📧 Password reset email sent to ${user.email}:`, info.messageId);

            return {
                success: true,
                message: 'Password reset email sent successfully',
                messageId: info.messageId
            };

        } catch (error) {
            console.error('❌ Error sending password reset email:', error);
            return {
                success: false,
                message: 'Failed to send password reset email',
                error: error.message
            };
        }
    }

    /**
     * Send welcome email after successful verification
     */
    async sendWelcomeEmail(user) {
        if (!this.isConfigured) {
            console.log('📧 Email not configured. Welcome email not sent.');
            return { success: false, message: 'Email service not configured' };
        }

        try {
            const dashboardUrl = `${process.env.CLIENT_URL}/dashboard`;

            const mailOptions = {
                from: {
                    name: 'MERN Intern Assignment',
                    address: process.env.EMAIL_FROM || process.env.EMAIL_USER
                },
                to: user.email,
                subject: 'Welcome to MERN Intern Assignment!',
                html: this.getWelcomeEmailTemplate(user.name, dashboardUrl, user.role),
                text: `
                    Hi ${user.name},
                    
                    Welcome to MERN Intern Assignment! Your email has been verified successfully.
                    
                    You can now access your ${user.role} dashboard at: ${dashboardUrl}
                    
                    If you have any questions, please don't hesitate to contact us.
                    
                    Best regards,
                    MERN Intern Assignment Team
                `
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log(`📧 Welcome email sent to ${user.email}:`, info.messageId);

            return {
                success: true,
                message: 'Welcome email sent successfully',
                messageId: info.messageId
            };

        } catch (error) {
            console.error('❌ Error sending welcome email:', error);
            return {
                success: false,
                message: 'Failed to send welcome email',
                error: error.message
            };
        }
    }

    /**
     * Get HTML template for verification email
     */
    getVerificationEmailTemplate(name, verificationUrl) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Verify Your Email</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #007bff; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .button { display: inline-block; padding: 12px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>MERN Intern Assignment</h1>
                </div>
                <div class="content">
                    <h2>Hi ${name}!</h2>
                    <p>Welcome to MERN Intern Assignment! Please verify your email address to complete your registration.</p>
                    <p>Click the button below to verify your email:</p>
                    <a href="${verificationUrl}" class="button">Verify Email Address</a>
                    <p>Or copy and paste this link in your browser:</p>
                    <p><a href="${verificationUrl}">${verificationUrl}</a></p>
                    <p>This link will expire in 24 hours.</p>
                    <p>If you didn't create an account, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 MERN Intern Assignment. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Get HTML template for password reset email
     */
    getPasswordResetEmailTemplate(name, resetUrl) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reset Your Password</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .button { display: inline-block; padding: 12px 30px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 5px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <h2>Hi ${name}!</h2>
                    <p>You have requested to reset your password for your MERN Intern Assignment account.</p>
                    <p>Click the button below to reset your password:</p>
                    <a href="${resetUrl}" class="button">Reset Password</a>
                    <p>Or copy and paste this link in your browser:</p>
                    <p><a href="${resetUrl}">${resetUrl}</a></p>
                    <div class="warning">
                        <strong>Important:</strong> This link will expire in 1 hour for security reasons.
                    </div>
                    <p>If you didn't request this password reset, please ignore this email and your password will remain unchanged.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 MERN Intern Assignment. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Get HTML template for welcome email
     */
    getWelcomeEmailTemplate(name, dashboardUrl, role) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to MERN Intern Assignment</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #28a745; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .button { display: inline-block; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                .role-badge { background: #007bff; color: white; padding: 4px 8px; border-radius: 3px; font-size: 12px; text-transform: uppercase; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Welcome to MERN Intern Assignment!</h1>
                </div>
                <div class="content">
                    <h2>Hi ${name}!</h2>
                    <p>Congratulations! Your email has been verified successfully.</p>
                    <p>Your account role: <span class="role-badge">${role}</span></p>
                    <p>You can now access all features of your ${role} dashboard.</p>
                    <a href="${dashboardUrl}" class="button">Go to Dashboard</a>
                    <p>If you have any questions or need assistance, please don't hesitate to contact us.</p>
                    <p>Happy learning!</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 MERN Intern Assignment. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }
}

// Create and export singleton instance
const emailService = new EmailService();

module.exports = emailService;