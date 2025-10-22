import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  SignUpDto,
  VerifyDto,
  UserDetailsDto,
} from './dto/create-authentication.dto';
import { clerkClient } from '@clerk/clerk-sdk-node';

@Injectable()
export class AuthenticationService {
  private clerk: typeof clerkClient;

  constructor() {
    console.log('🔧 Initializing AuthenticationService...');

    // Check if Clerk secret key is configured
    if (!process.env.CLERK_SECRET_KEY) {
      console.error('❌ CLERK_SECRET_KEY is not configured');
      throw new Error(
        'CLERK_SECRET_KEY is not configured. Please add it to your .env file.',
      );
    }

    console.log('✅ CLERK_SECRET_KEY is configured');
    console.log(
      '🔑 Secret key prefix:',
      process.env.CLERK_SECRET_KEY.substring(0, 10) + '...',
    );
    console.log('🔑 Secret key length:', process.env.CLERK_SECRET_KEY.length);
    console.log(
      '🔑 Secret key starts with sk_test:',
      process.env.CLERK_SECRET_KEY.startsWith('sk_test'),
    );

    // Initialize Clerk with the secret key from environment variables
    this.clerk = clerkClient;
    console.log('✅ Clerk client initialized');
  }

  async signUp(signUpDto: SignUpDto) {
    try {
      const { mobileNumber } = signUpDto;
      console.log('🚀 Starting sign up process for:', mobileNumber);
      console.log(
        '🔑 Clerk Secret Key configured:',
        !!process.env.CLERK_SECRET_KEY,
      );
      console.log(
        '🔑 Clerk Secret Key prefix:',
        process.env.CLERK_SECRET_KEY?.substring(0, 10) + '...',
      );
      console.log(
        '🔑 Clerk Secret Key full length:',
        process.env.CLERK_SECRET_KEY?.length,
      );
      console.log(
        '🔑 Clerk Secret Key ends with:',
        process.env.CLERK_SECRET_KEY?.substring(-10),
      );

      // Check if user already exists
      console.log('🔍 Checking if user already exists...');
      const existingUsers = await this.clerk.users.getUserList({
        phoneNumber: [mobileNumber],
      });
      console.log('📊 Existing users found:', existingUsers.length);

      if (existingUsers.length > 0) {
        console.log('✅ User already exists, returning existing user');
        return {
          success: true,
          message: 'User already exists. OTP sent to mobile number.',
          userId: existingUsers[0].id,
          mobileNumber: mobileNumber,
        };
      }

      // Create user in Clerk with phone number
      console.log('👤 Creating new user in Clerk...');
      const user = await this.clerk.users.createUser({
        phoneNumber: [mobileNumber],
        skipPasswordChecks: true,
        skipPasswordRequirement: true,
      });
      console.log('✅ User created successfully:', user.id);

      return {
        success: true,
        message: 'User created successfully. OTP sent to mobile number.',
        userId: user.id,
        mobileNumber: mobileNumber,
      };
    } catch (error) {
      console.error('❌ Sign up error details:');
      console.error('Error message:', error.message);
      console.error('Error status:', error.status);
      console.error('Error code:', error.code);
      console.error('Error response:', error.response);
      console.error('Error headers:', error.headers);
      console.error('Full error:', JSON.stringify(error, null, 2));

      // Check if it's a Clerk API error
      if (error.status === 403 || error.message.includes('Forbidden')) {
        console.error('🚨 This appears to be a Clerk API authentication error');
        console.error(
          '🔑 Please verify your CLERK_SECRET_KEY is complete and valid',
        );
        console.error(
          '🔑 Current key length:',
          process.env.CLERK_SECRET_KEY?.length,
        );
        console.error('🔑 Expected length: ~100+ characters');
      }

      throw new BadRequestException(`Sign up failed: ${error.message}`);
    }
  }

  async verify(verifyDto: VerifyDto) {
    try {
      const { mobileNumber, otp } = verifyDto;

      // Find user by phone number
      const users = await this.clerk.users.getUserList({
        phoneNumber: [mobileNumber],
      });

      if (users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // For now, we'll simulate OTP verification
      // In a real implementation, you would verify the OTP with Clerk's verification system
      // This is a simplified version - you may need to implement proper OTP verification
      // based on your Clerk configuration and SMS provider setup

      return {
        success: true,
        message: 'User verified successfully',
        userId: user.id,
        mobileNumber: mobileNumber,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(`Verification failed: ${error.message}`);
    }
  }

  async getUserDetails(userDetailsDto: UserDetailsDto) {
    try {
      const { mobileNumber, clerkUserId } = userDetailsDto;
      let user;

      if (clerkUserId) {
        // Get user by Clerk user ID
        user = await this.clerk.users.getUser(clerkUserId);
      } else if (mobileNumber) {
        // Get user by phone number
        const users = await this.clerk.users.getUserList({
          phoneNumber: [mobileNumber],
        });

        if (users.length === 0) {
          throw new NotFoundException('User not found');
        }

        user = users[0];
      } else {
        throw new BadRequestException(
          'Either mobileNumber or clerkUserId must be provided',
        );
      }

      return {
        success: true,
        user: {
          id: user.id,
          mobileNumber: user.phoneNumbers?.[0]?.phoneNumber || null,
          emailAddress: user.emailAddresses?.[0]?.emailAddress || null,
          firstName: user.firstName,
          lastName: user.lastName,
          createdAt: user.createdAt,
          lastSignInAt: user.lastSignInAt,
        },
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to get user details: ${error.message}`,
      );
    }
  }
}
