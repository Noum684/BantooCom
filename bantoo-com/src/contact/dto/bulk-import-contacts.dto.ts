import { Transform, Type } from 'class-transformer';
import {
    ArrayMaxSize,
    ArrayMinSize,
    IsArray,
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from 'class-validator';

export class BulkContactItemDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    phone: string;

    @Transform(({ value }) => {
        if (typeof value === 'string' && value.trim() === '') {
            return undefined;
        }
        if (value === null || value === undefined) {
            return undefined;
        }
        return value;
    })
    @IsOptional()
    @IsEmail()
    @MaxLength(255)
    email?: string;
}

export class BulkImportContactsDto {
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(200)
    @ValidateNested({ each: true })
    @Type(() => BulkContactItemDto)
    contacts!: BulkContactItemDto[];
}