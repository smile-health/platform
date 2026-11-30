import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const createDisposedBastSchemaBody = z.object({
    bast_no: z
        .string({ error: typeMessage('BAST number is required') })
        .min(1, { message: 'BAST number cannot be empty' }),
    disposal_comments: z.string({ error: typeMessage('Disposal comments must be a string') }).optional(),
    instruction_type_id: z
        .number({ error: typeMessage('Instruction type ID must be a number') })
        .int({ message: 'Instruction type ID must be an integer' }),
    instruction_type_label: z
        .string({ error: typeMessage('Instruction type label is required') })
        .min(1, { message: 'Instruction type label cannot be empty' }),

    sender: z.object({
        address: z
            .string({ error: typeMessage('Address is required') })
            .min(1, { message: 'Address cannot be empty' }),
        entity_id: z
            .number({ error: typeMessage('Entity ID must be a number') })
            .int({ message: 'Entity ID must be an integer' }),
        entity_name: z
            .string({ error: typeMessage('Entity name is required') })
            .min(1, { message: 'Entity name cannot be empty' }),
        province_name: z.string({ error: typeMessage('Province name is required') }),
        regency_name: z.string({ error: typeMessage('Regency name is required') }),
        status: z
            .number({ error: typeMessage('Status must be a number') })
            .int({ message: 'Status must be an integer' }),
        type: z
            .number({ error: typeMessage('Type must be a number') })
            .int({ message: 'Type must be an integer' }),
        type_label: z.string({ error: typeMessage('Type label is required') }),
    }),

    disposal_items: z
        .array(
            z.object({
                material_id: z
                    .number({ error: typeMessage('Material ID must be a number') })
                    .int({ message: 'Material ID must be an integer' }),
                material_name: z
                    .string({ error: typeMessage('Material name is required') })
                    .min(1, { message: 'Material name cannot be empty' }),
                qty: z
                    .number({ error: typeMessage('Quantity must be a number') })
                    .int({ message: 'Quantity must be an integer' })
                    .positive({ message: 'Quantity must be greater than 0' }),
            }),
        )
        .min(1, { message: 'At least one disposal item is required' }),

    user_created_by: z.object({
        email: z
            .string({ error: typeMessage('Email is required') })
            .email({ message: 'Invalid email format' }),
        firstname: z.string({ error: typeMessage('First name is required') }),
        lastname: z.string({ error: typeMessage('Last name must be a string') }).optional(),
        username: z
            .string({ error: typeMessage('Username is required') })
            .min(1, { message: 'Username cannot be empty' }),
        user_uuid: z
            .string({ error: typeMessage('User UUID is required') })
            .uuid({ message: 'User UUID must be a valid UUID' }),
    }),

    created_at: z
        .string({ error: typeMessage('Created at timestamp is required') })
        .datetime({ message: 'Invalid datetime format for created_at' }),
    updated_at: z
        .string({ error: typeMessage('Updated at timestamp is required') })
        .datetime({ message: 'Invalid datetime format for updated_at' }),
});

export const createDisposedBastSchema = z.object({
    body: createDisposedBastSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
