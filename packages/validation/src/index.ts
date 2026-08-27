export { SexeEnum } from './common.schema.js';
export type { Sexe } from './common.schema.js';

export { LoginSchema, CreateAdminSchema } from './auth.schema.js';
export type { LoginInput, CreateAdminInput } from './auth.schema.js';

export {
  Step1IdentitySchema,
  Step2AcademicObject,
  Step2AcademicSchema,
  Step3FamilySchema,
  Step4ContactSchema,
  CompleteApplicationSchema,
  ApplicationStatusEnum,
  UpdateStatusSchema,
  ApplicationQuerySchema,
} from './application.schema.js';
export type {
  Step1IdentityInput,
  Step2AcademicInput,
  Step3FamilyInput,
  Step4ContactInput,
  CompleteApplicationInput,
  ApplicationStatusType,
  UpdateStatusInput,
  ApplicationQueryInput,
} from './application.schema.js';

export { DocumentTypeEnum, DocumentMetadataSchema } from './document.schema.js';
export type { DocumentType, DocumentMetadata } from './document.schema.js';

export { CreateFiliereSchema, CreateNiveauSchema } from './referential.schema.js';
export type { CreateFiliereInput, CreateNiveauInput } from './referential.schema.js';
