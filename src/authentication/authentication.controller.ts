import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthenticationService } from './authentication.service';
import {
  SignUpDto,
  VerifyDto,
  UserDetailsDto,
} from './dto/create-authentication.dto';

@ApiTags('authentication')
@Controller('authentication')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Post('sign-up')
  @ApiOperation({
    summary: 'User Sign Up',
    description: 'Create a new user account with mobile number and send OTP',
  })
  @ApiBody({ type: SignUpDto })
  @ApiResponse({
    status: 200,
    description: 'User created successfully or user already exists',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: {
          type: 'string',
          example: 'User created successfully. OTP sent to mobile number.',
        },
        userId: { type: 'string', example: 'user_2abc123def456' },
        mobileNumber: { type: 'string', example: '+1234567890' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid input or sign up failed',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Sign up failed: [error details]' },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  async signUp(@Body() signUpDto: SignUpDto) {
    console.log(
      '📨 Received sign-up request:',
      JSON.stringify(signUpDto, null, 2),
    );
    return this.authenticationService.signUp(signUpDto);
  }

  @Post('verify')
  @ApiOperation({
    summary: 'Verify User',
    description: 'Verify user with OTP code received via SMS',
  })
  @ApiBody({ type: VerifyDto })
  @ApiResponse({
    status: 200,
    description: 'User verified successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'User verified successfully' },
        userId: { type: 'string', example: 'user_2abc123def456' },
        mobileNumber: { type: 'string', example: '+1234567890' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid OTP or verification failed',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Verification failed: [error details]',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  async verify(@Body() verifyDto: VerifyDto) {
    return this.authenticationService.verify(verifyDto);
  }

  @Get('details')
  @ApiOperation({
    summary: 'Get User Details',
    description: 'Retrieve user details by mobile number or Clerk user ID',
  })
  @ApiQuery({
    name: 'mobileNumber',
    required: false,
    description: 'Mobile number to search for user details',
    example: '+1234567890',
  })
  @ApiQuery({
    name: 'clerkUserId',
    required: false,
    description: 'Clerk user ID to search for user details',
    example: 'user_2abc123def456',
  })
  @ApiResponse({
    status: 200,
    description: 'User details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'user_2abc123def456' },
            mobileNumber: { type: 'string', example: '+1234567890' },
            emailAddress: { type: 'string', example: 'user@example.com' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            createdAt: { type: 'number', example: 1640995200000 },
            lastSignInAt: { type: 'number', example: 1640995200000 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad Request - Either mobileNumber or clerkUserId must be provided',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Either mobileNumber or clerkUserId must be provided',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async getUserDetails(@Query() userDetailsDto: UserDetailsDto) {
    return this.authenticationService.getUserDetails(userDetailsDto);
  }
}
