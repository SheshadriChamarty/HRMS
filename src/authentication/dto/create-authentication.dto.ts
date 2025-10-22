import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignUpDto {
  @ApiProperty({
    description: 'Mobile number for user registration',
    example: '+1234567890',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  mobileNumber: string;
}

export class VerifyDto {
  @ApiProperty({
    description: 'Mobile number of the user to verify',
    example: '+1234567890',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  mobileNumber: string;

  @ApiProperty({
    description: 'OTP code received via SMS',
    example: '123456',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class UserDetailsDto {
  @ApiPropertyOptional({
    description: 'Mobile number to search for user details',
    example: '+1234567890',
    type: String,
  })
  @IsOptional()
  @IsString()
  mobileNumber?: string;

  @ApiPropertyOptional({
    description: 'Clerk user ID to search for user details',
    example: 'user_2abc123def456',
    type: String,
  })
  @IsOptional()
  @IsString()
  clerkUserId?: string;
}
