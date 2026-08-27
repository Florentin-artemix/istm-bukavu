import * as dotenv from 'dotenv';
import * as path from 'path';

// Charge les variables d'environnement depuis le fichier racine .env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config();

if (!process.env['DATABASE_URL']) {
  process.env['DATABASE_URL'] =
    'postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public';
}

import { PrismaClient, RoleAdmin, StatutCandidature, Sexe } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du seed ISTM-Bukavu…');

  // 1. Configuration des comptes Administrateurs
  const superAdminEmail = 'admin@istm-bukavu.ac.cd';
  const superAdminPassword = 'ISTM@Admin2024!';

  const agentEmail = 'agent@istm-bukavu.ac.cd';
  const agentPassword = 'ISTM@Agent2024!';

  let superAdmin = await prisma.admin.findUnique({
    where: { email: superAdminEmail },
  });

  if (!superAdmin) {
    const passwordHash = await argon2.hash(superAdminPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    superAdmin = await prisma.admin.create({
      data: {
        nom: 'Admin',
        prenom: 'Système',
        email: superAdminEmail,
        passwordHash,
        role: RoleAdmin.SUPER_ADMIN,
        actif: true,
      },
    });

    console.log(`✅ SUPER_ADMIN créé : ${superAdminEmail} / ${superAdminPassword}`);
  } else {
    console.log(`ℹ️  SUPER_ADMIN ${superAdminEmail} existe déjà.`);
  }

  let agentAdmin = await prisma.admin.findUnique({
    where: { email: agentEmail },
  });

  if (!agentAdmin) {
    const passwordHash = await argon2.hash(agentPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    agentAdmin = await prisma.admin.create({
      data: {
        nom: 'Bureau',
        prenom: 'Inscriptions',
        email: agentEmail,
        passwordHash,
        role: RoleAdmin.AGENT_ACADEMIQUE,
        actif: true,
      },
    });

    console.log(`✅ AGENT_ACADEMIQUE créé : ${agentEmail} / ${agentPassword}`);
  } else {
    console.log(`ℹ️  AGENT_ACADEMIQUE ${agentEmail} existe déjà.`);
  }

  // 2. Seed des filières si vide
  const filiereCount = await prisma.filiere.count();
  if (filiereCount === 0) {
    await prisma.filiere.createMany({
      data: [
        {
          code: 'SI',
          nom: 'Sciences Infirmières',
          mention: 'Sciences Infirmières',
          parcours: 'Hospitalier',
          description: 'Formation complète en soins infirmiers hospitaliers.',
          active: true,
        },
        {
          code: 'SF',
          nom: 'Sage-Femme',
          mention: 'Sciences Infirmières',
          parcours: 'Sage-Femme',
          description: 'Formation en obstétrique et santé reproductive.',
          active: true,
        },
        {
          code: 'TL',
          nom: 'Techniques de Laboratoire',
          mention: 'Biologie Médicale',
          parcours: 'Laboratoire',
          description: 'Formation en analyses biomédicales et laboratoire clinique.',
          active: true,
        },
        {
          code: 'SP',
          nom: 'Santé Publique',
          mention: 'Santé Publique',
          parcours: 'Santé Communautaire',
          description: 'Formation en gestion des programmes de santé publique.',
          active: true,
        },
        {
          code: 'NUT',
          nom: 'Nutrition et Diététique',
          mention: 'Sciences de la Santé',
          parcours: 'Nutrition',
          description: 'Formation en nutrition clinique et diététique.',
          active: true,
        },
      ],
    });
    console.log('✅ 5 filières créées.');
  }

  // 3. Seed des niveaux si vide
  const niveauCount = await prisma.niveau.count();
  if (niveauCount === 0) {
    await prisma.niveau.createMany({
      data: [
        { code: 'G1', libelle: 'Première Graduat (G1)', ordre: 1, actif: true },
        { code: 'G2', libelle: 'Deuxième Graduat (G2)', ordre: 2, actif: true },
        { code: 'G3', libelle: 'Troisième Graduat (G3)', ordre: 3, actif: true },
        { code: 'L1', libelle: 'Première Licence (L1)', ordre: 4, actif: true },
        { code: 'L2', libelle: 'Deuxième Licence (L2)', ordre: 5, actif: true },
      ],
    });
    console.log('✅ 5 niveaux créés.');
  }

  // Récupération des filières et niveaux pour les relations
  const filieres = await prisma.filiere.findMany();
  const niveaux = await prisma.niveau.findMany({ orderBy: { ordre: 'asc' } });

  const fSI = filieres.find((f) => f.code === 'SI') ?? filieres[0]!;
  const fSF = filieres.find((f) => f.code === 'SF') ?? filieres[1]!;
  const fTL = filieres.find((f) => f.code === 'TL') ?? filieres[2]!;
  const fSP = filieres.find((f) => f.code === 'SP') ?? filieres[3]!;
  const fNUT = filieres.find((f) => f.code === 'NUT') ?? filieres[4]!;

  const nL1 = niveaux.find((n) => n.code === 'L1') ?? niveaux[0]!;
  const nG1 = niveaux.find((n) => n.code === 'G1') ?? niveaux[0]!;

  // 4. Seed des 6 candidatures de démonstration
  const candidaturesDemo = [
    {
      codeSuivi: 'ISTM-2026-DEMO01',
      statut: StatutCandidature.VALIDE,
      nom: 'KABILA WA KABILA',
      postnom: 'Patrick',
      prenom: 'Jean-Paul',
      sexe: Sexe.M,
      dateNaissance: new Date('2004-03-12'),
      lieuNaissance: 'Bukavu',
      nationalite: 'Congolaise',
      provinceOrigine: 'Sud-Kivu',
      villeTerritoire: 'Bukavu',
      commune: 'Ibanda',
      quartier: 'Nyalukemba',
      avenueRue: 'Avenue Maniema',
      numeroMaison: '14',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Collège Alfajiri',
      optionSecondaire: 'Chimie-Biologie',
      pourcentageExetat: 72.5,
      anneeObtentionExetat: '2023',
      filiereChoix1Id: fSI.id,
      niveauChoix1Id: nL1.id,
      filiereChoix2Id: fTL.id,
      niveauChoix2Id: nL1.id,
      nomPere: 'KABILA Thomas',
      professionPere: 'Enseignant',
      nomMere: 'M’BASHIGE Francine',
      professionMere: 'Infirmière',
      nomTuteur: 'KABILA Thomas',
      telephoneTuteur: '+243997123456',
      relationTuteur: 'Père',
      email: 'patrick.kabila@demo.cd',
      telephone: '+243817123456',
      adresseResidence: 'Bukavu, Nyalukemba N°14',
      lettreMotivation: 'Passionné de soins hospitaliers et d’éthique médicale.',
      declarationHonneur: true,
      adminTraitantId: superAdmin.id,
      dateTraitement: new Date('2026-08-25T14:30:00Z'),
    },
    {
      codeSuivi: 'ISTM-2026-DEMO02',
      statut: StatutCandidature.VALIDE,
      nom: 'NABINTU CIRHULWIRE',
      postnom: 'Aline',
      prenom: 'Marie',
      sexe: Sexe.F,
      dateNaissance: new Date('2005-07-22'),
      lieuNaissance: 'Walungu',
      nationalite: 'Congolaise',
      provinceOrigine: 'Sud-Kivu',
      villeTerritoire: 'Walungu',
      commune: 'Walungu-Centre',
      quartier: 'Mushinga',
      avenueRue: 'Route Principale',
      numeroMaison: '05',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Lycée Wima',
      optionSecondaire: 'Pédagogie Générale',
      pourcentageExetat: 68.0,
      anneeObtentionExetat: '2023',
      filiereChoix1Id: fSF.id,
      niveauChoix1Id: nL1.id,
      filiereChoix2Id: fNUT.id,
      niveauChoix2Id: nL1.id,
      nomPere: 'CIRHULWIRE Justin',
      professionPere: 'Agronome',
      nomMere: 'NAMWEZI Sifa',
      professionMere: 'Commerçante',
      nomTuteur: 'CIRHULWIRE Justin',
      telephoneTuteur: '+243994567890',
      relationTuteur: 'Père',
      email: 'aline.nabintu@demo.cd',
      telephone: '+243824567890',
      adresseResidence: 'Bukavu, Panzi',
      lettreMotivation: 'Dévouée à la santé maternelle et infantile.',
      declarationHonneur: true,
      adminTraitantId: agentAdmin.id,
      dateTraitement: new Date('2026-08-26T09:15:00Z'),
    },
    {
      codeSuivi: 'ISTM-2026-DEMO03',
      statut: StatutCandidature.EN_ATTENTE,
      nom: 'MUGISHO BIRINDWA',
      postnom: 'Justin',
      prenom: 'Christian',
      sexe: Sexe.M,
      dateNaissance: new Date('2003-11-05'),
      lieuNaissance: 'Kabare',
      nationalite: 'Congolaise',
      provinceOrigine: 'Sud-Kivu',
      villeTerritoire: 'Kabare',
      commune: 'Cirunga',
      quartier: 'Bugorhe',
      avenueRue: 'Avenue de l’Hôpital',
      numeroMaison: '22',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Institut Bwindi',
      optionSecondaire: 'Scientifique',
      pourcentageExetat: 58.0,
      anneeObtentionExetat: '2023',
      filiereChoix1Id: fTL.id,
      niveauChoix1Id: nG1.id,
      nomPere: 'BIRINDWA Joseph',
      professionPere: 'Cultivateur',
      nomMere: 'M’MAHESHE Solange',
      professionMere: 'Ménagère',
      nomTuteur: 'BIRINDWA Joseph',
      telephoneTuteur: '+243998877665',
      relationTuteur: 'Père',
      email: 'justin.mugisho@demo.cd',
      telephone: '+243818877665',
      adresseResidence: 'Bukavu, Kadutu',
      lettreMotivation: 'Intéressé par le diagnostic biologique et l’analyse en laboratoire.',
      declarationHonneur: true,
    },
    {
      codeSuivi: 'ISTM-2026-DEMO04',
      statut: StatutCandidature.EN_ATTENTE,
      nom: 'ZAWADI BAHATI',
      postnom: 'Espérance',
      prenom: 'Gloria',
      sexe: Sexe.F,
      dateNaissance: new Date('2004-09-18'),
      lieuNaissance: 'Goma',
      nationalite: 'Congolaise',
      provinceOrigine: 'Nord-Kivu',
      villeTerritoire: 'Goma',
      commune: 'Goma',
      quartier: 'Les Volcans',
      avenueRue: 'Boulevard Kanyamuhanga',
      numeroMaison: '88',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Institut Mikeno',
      optionSecondaire: 'Nutrition',
      pourcentageExetat: 64.5,
      anneeObtentionExetat: '2023',
      filiereChoix1Id: fNUT.id,
      niveauChoix1Id: nL1.id,
      filiereChoix2Id: fSP.id,
      niveauChoix2Id: nL1.id,
      nomPere: 'BAHATI Samuel',
      professionPere: 'Commerçant',
      nomMere: 'NEEMA Clarisse',
      professionMere: 'Couturière',
      nomTuteur: 'BAHATI Samuel',
      telephoneTuteur: '+243991223344',
      relationTuteur: 'Père',
      email: 'esperance.zawadi@demo.cd',
      telephone: '+243821223344',
      adresseResidence: 'Goma, Quartier Mabanga',
      lettreMotivation: 'Combattre la malnutrition chez les enfants au Kivu.',
      declarationHonneur: true,
    },
    {
      codeSuivi: 'ISTM-2026-DEMO05',
      statut: StatutCandidature.REJETE,
      nom: 'KASEREKA KAMBALE',
      postnom: 'Serge',
      prenom: 'Éric',
      sexe: Sexe.M,
      dateNaissance: new Date('2002-04-30'),
      lieuNaissance: 'Butembo',
      nationalite: 'Congolaise',
      provinceOrigine: 'Nord-Kivu',
      villeTerritoire: 'Butembo',
      commune: 'Bulengera',
      quartier: 'Kikyo',
      avenueRue: 'Avenue Présidence',
      numeroMaison: '09',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Institut Kambali',
      optionSecondaire: 'Pédagogie',
      pourcentageExetat: 48.0,
      anneeObtentionExetat: '2022',
      filiereChoix1Id: fTL.id,
      niveauChoix1Id: nG1.id,
      nomPere: 'KAMBALE Moïse',
      professionPere: 'Chauffeur',
      nomMere: 'KAVIRA Adrienne',
      professionMere: 'Commerçante',
      nomTuteur: 'KAMBALE Moïse',
      telephoneTuteur: '+243993344556',
      relationTuteur: 'Père',
      email: 'serge.kasereka@demo.cd',
      telephone: '+243813344556',
      adresseResidence: 'Butembo, Bulengera',
      lettreMotivation: 'Volonté d’apprendre la biologie médicale.',
      declarationHonneur: true,
      motifRejet:
        'Pourcentage Exetat insuffisant (48%) : le seuil minimal réglementaire d’admissibilité est de 50%.',
      adminTraitantId: superAdmin.id,
      dateTraitement: new Date('2026-08-26T11:00:00Z'),
    },
    {
      codeSuivi: 'ISTM-2026-DEMO06',
      statut: StatutCandidature.REJETE,
      nom: 'FEZA MWAMINI',
      postnom: 'Chantal',
      prenom: 'Dorcas',
      sexe: Sexe.F,
      dateNaissance: new Date('2003-12-14'),
      lieuNaissance: 'Uvira',
      nationalite: 'Congolaise',
      provinceOrigine: 'Sud-Kivu',
      villeTerritoire: 'Uvira',
      commune: 'Mulongwe',
      quartier: 'Rombe 1',
      avenueRue: 'Avenue du Port',
      numeroMaison: '31',
      typeInscription: 'Nouvelle inscription',
      ecoleProvenance: 'Institut Mwanga',
      optionSecondaire: 'Littéraire',
      pourcentageExetat: 51.5,
      anneeObtentionExetat: '2023',
      filiereChoix1Id: fSP.id,
      niveauChoix1Id: nL1.id,
      nomPere: 'MWAMINI Édouard',
      professionPere: 'Pêcheur',
      nomMere: 'SIFA Henriette',
      professionMere: 'Ménagère',
      nomTuteur: 'MWAMINI Édouard',
      telephoneTuteur: '+243995566778',
      relationTuteur: 'Père',
      email: 'chantal.feza@demo.cd',
      telephone: '+243825566778',
      adresseResidence: 'Uvira, Mulongwe',
      lettreMotivation: 'Sensibilisation aux épidémies et santé environnementale.',
      declarationHonneur: true,
      motifRejet:
        'Dossier administratif incomplet : attestation de réussite scolaire non visée par l’Inspection provinciale.',
      adminTraitantId: agentAdmin.id,
      dateTraitement: new Date('2026-08-26T16:20:00Z'),
    },
  ];

  for (const c of candidaturesDemo) {
    const existing = await prisma.candidature.findUnique({
      where: { codeSuivi: c.codeSuivi },
    });

    if (!existing) {
      await prisma.candidature.create({
        data: c,
      });
      console.log(`✅ Candidature ${c.codeSuivi} (${c.nom} — ${c.statut}) créée.`);
    }
  }

  console.log('🌱 Seed ISTM-Bukavu terminé avec succès.');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
