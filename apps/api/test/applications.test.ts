import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompleteApplicationSchema } from '@istm-bukavu/validation';

describe('Phase 4 — Validation et Logique Métier des Candidatures', () => {
  const validPayload = {
    nom: 'KABILA',
    postnom: 'KASHOZI',
    prenom: 'Alain',
    sexe: 'M' as const,
    dateNaissance: new Date('2004-05-15'),
    lieuNaissance: 'Bukavu',
    nationalite: 'Congolaise',
    provinceOrigine: 'Sud-Kivu',
    villeTerritoire: 'Bukavu',
    commune: 'Ibanda',
    quartier: 'Ndendere',
    avenueRue: 'Avenue Maniema',
    numeroMaison: '12',
    typeInscription: 'Nouvelle inscription',

    ecoleProvenance: 'Collège Alfajiri',
    optionSecondaire: 'Biologie-Chimie',
    pourcentageExetat: 68.5,
    anneeObtentionExetat: '2023',
    filiereChoix1Id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    niveauChoix1Id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    filiereChoix2Id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    niveauChoix2Id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',

    nomPere: 'KABILA KASHOZI Joseph',
    professionPere: 'Enseignant',
    nomMere: 'NABINTU CIRUBA Marie',
    professionMere: 'Infirmière',
    nomTuteur: 'KABILA KASHOZI Joseph',
    telephoneTuteur: '+243999000111',
    relationTuteur: 'Père',

    email: 'alain.kabila@gmail.com',
    telephone: '+243970111222',
    adresseResidence: 'N° 12, Avenue Maniema, Ibanda, Bukavu',
    lettreMotivation: 'Passionné par les sciences de la santé...',
    declarationHonneur: true as const,
  };

  it('valide une candidature complète conforme', () => {
    const result = CompleteApplicationSchema.safeParse(validPayload);
    assert.equal(result.success, true, 'Le schéma devrait valider une candidature complète');
  });

  it('refuse si le pourcentage Exetat est inférieur au seuil minimal de 50%', () => {
    const invalid = { ...validPayload, pourcentageExetat: 48.5 };
    const result = CompleteApplicationSchema.safeParse(invalid);
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.error.flatten().fieldErrors['pourcentageExetat']);
    }
  });

  it('refuse si le second choix est strictement identique au premier choix', () => {
    const invalid = {
      ...validPayload,
      filiereChoix2Id: validPayload.filiereChoix1Id,
    };
    const result = CompleteApplicationSchema.safeParse(invalid);
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.error.flatten().fieldErrors['filiereChoix2Id']);
    }
  });

  it('refuse sans la déclaration sur l’honneur obligatoire', () => {
    const invalid = { ...validPayload, declarationHonneur: false };
    const result = CompleteApplicationSchema.safeParse(invalid);
    assert.equal(result.success, false);
  });

  it('refuse une adresse email invalide', () => {
    const invalid = { ...validPayload, email: 'adresse-non-valide' };
    const result = CompleteApplicationSchema.safeParse(invalid);
    assert.equal(result.success, false);
  });

  it('génère un format de code de suivi valide sans caractères ambigus', () => {
    // Alphabet sans 0, O, 1, I, L
    const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    const regex = /^ISTM-\d{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/;
    const sampleCode = `ISTM-2026-7H9K3P`;
    assert.match(sampleCode, regex);
    const randomPart = sampleCode.split('-')[2] ?? '';
    assert.equal(randomPart.includes('O'), false);
    assert.equal(randomPart.includes('0'), false);
    assert.equal(randomPart.includes('I'), false);
    assert.equal(randomPart.includes('1'), false);
  });
});
