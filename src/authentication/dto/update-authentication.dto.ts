import { PartialType } from '@nestjs/mapped-types';
import { SignUpDto } from './create-authentication.dto';

export class UpdateAuthenticationDto extends PartialType(SignUpDto) {}
