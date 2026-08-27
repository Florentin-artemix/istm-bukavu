import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PasswordService } from '../src/auth/password.service';
import { SessionService } from '../src/auth/session.service';
import { ApplicationWorkflowService } from '../src/applications/application-workflow.service';
import { UploadValidationService } from '../src/documents/upload-validation';
import { CompleteApplicationSchema } from '@istm-bukavu/validation';

describe('Phase 7 — Smoke Tests & Durcissement de la Chaîne Globale', () => {
  const passwordService = new PasswordService();
  const mockPrisma = {
    candidature: {
      findUnique: async () => null,
    },
  } as any;
  const sessionService = new SessionService(mockPrisma);
  const workflowService = new ApplicationWorkflowService(mockPrisma);
  const uploadValidator = new UploadValidationService();

  describe('1. Sécurité Cryptographique & Hachage Argon2id', () => {
    it('génère une empreinte Argon2id conforme aux exigences (m=64Mo, t=3, p=4)', async () => {
      const testPassword = 'TestPassword123!@#';
      const hash = await passwordService.hash(testPassword);

      // Vérifie la signature standard Argon2id
      assert.ok(hash.startsWith('$argon2id$'), 'Le hash doit être au format argon2id');
      assert.ok(hash.includes('m=65536'), 'La mémoire doit être configurée à 64 Mo (65536 Ko)');
      assert.ok(hash.includes('t=3'), 'Le temps doit comporter 3 itérations');
      assert.ok(hash.includes('p=4'), 'Le parallélisme doit comporter 4 threads');

      // Vérifie la vérification positive et négative
      const isValid = await passwordService.verify(hash, testPassword);
      assert.equal(isValid, true, 'Le mot de passe valide doit être confirmé');

      const isInvalid = await passwordService.verify(hash, 'WrongPassword!');
      assert.equal(isInvalid, false, 'Un mauvais mot de passe doit être rejeté');
    });

    it('calcule une empreinte SHA-256 de jeton de session', () => {
      const sampleToken = 'c8b9d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2';
      const tokenHash = sessionService.hashToken(sampleToken);

      assert.equal(tokenHash.length, 64, 'Le hash SHA-256 doit faire 64 caractères hex');
      assert.notEqual(sampleToken, tokenHash, 'Le jeton en clair ne doit pas être égal à son hash');
    });
  });

  describe('2. Génération Sécurisée des Codes de Suivi', () => {
    it('génère un code avec le format institutionnel ISTM-2026-XXXXXX sans ambiguïté', async () => {
      const currentYear = new Date().getFullYear();
      const code = await workflowService.generateUniqueTrackingCode();

      assert.match(code, new RegExp(`^ISTM-${currentYear}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$`));
      const randomPart = code.split('-')[2] ?? '';

      // Vérifie l'exclusion absolue des caractères ambigus
      assert.equal(randomPart.includes('0'), false);
      assert.equal(randomPart.includes('O'), false);
      assert.equal(randomPart.includes('1'), false);
      assert.equal(randomPart.includes('I'), false);
      assert.equal(randomPart.includes('L'), false);
    });
  });

  describe('3. Chaîne Complète de Validation Documentaire & Métier', () => {
    it('valide l’intégration du dossier candidat et des pièces requises', () => {
      const candidateData = {
        nom: 'KASEREKA',
        postnom: 'PALUKU',
        prenom: 'Guillaume',
        sexe: 'M' as const,
        dateNaissance: new Date('2003-08-20'),
        lieuNaissance: 'Goma',
        nationalite: 'Congolaise',
        provinceOrigine: 'Nord-Kivu',
        villeTerritoire: 'Goma',
        commune: 'Karisimbi',
        quartier: 'Mabanga',
        avenueRue: 'Avenue des Volcans',
        numeroMaison: '45',
        typeInscription: 'Nouvelle inscription',

        ecoleProvenance: 'Institut de Goma',
        optionSecondaire: 'Nutrition',
        pourcentageExetat: 62.0,
        anneeObtentionExetat: '2023',
        filiereChoix1Id: '11111111-1111-1111-1111-111111111111',
        niveauChoix1Id: '22222222-2222-2222-2222-222222222222',

        nomPere: 'PALUKU Jean',
        professionPere: 'Commerçant',
        nomMere: 'KAVIRA Marie',
        professionMere: 'Ménagère',
        nomTuteur: 'PALUKU Jean',
        telephoneTuteur: '+243990000000',
        relationTuteur: 'Père',

        email: 'guillaume.paluku@gmail.com',
        telephone: '+243810000000',
        adresseResidence: 'Goma, Mabanga Sud',
        lettreMotivation: 'Je désire intégrer l’ISTM pour devenir professionnel de santé.',
        declarationHonneur: true as const,
      };

      const result = CompleteApplicationSchema.safeParse(candidateData);
      assert.equal(result.success, true);

      // Simulation de la validation du fichier diplôme via Magic Bytes
      const validPdf = Buffer.from('%PDF-1.7 Diplome officiel Exetat');
      const file = {
        fieldname: 'diplome',
        originalname: 'diplome_officiel.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: validPdf.length,
        buffer: validPdf,
      } as Express.Multer.File;

      const validatedFile = uploadValidator.validateFile(file, {
        allowedMimes: ['application/pdf'],
        maxSizeBytes: 5 * 1024 * 1024,
        label: 'Diplôme',
      });

      assert.equal(validatedFile.realMimeType, 'application/pdf');
      assert.equal(validatedFile.sanitizedOriginalName, 'diplome_officiel.pdf');
    });
  });
});
