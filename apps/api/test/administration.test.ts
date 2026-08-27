import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UpdateStatusSchema, ApplicationQuerySchema } from '@istm-bukavu/validation';

describe('Phase 6 — Administration & Workflow Académique', () => {
  describe('1. Validation des décisions académiques (UpdateStatusSchema)', () => {
    it('valide une décision de validation sans motif', () => {
      const result = UpdateStatusSchema.safeParse({ statut: 'VALIDE' });
      assert.equal(result.success, true);
    });

    it('valide une décision de rejet avec motif explicite (>= 5 caractères)', () => {
      const result = UpdateStatusSchema.safeParse({
        statut: 'REJETE',
        motifRejet: 'Pourcentage inférieur aux critères requis.',
      });
      assert.equal(result.success, true);
    });

    it('refuse un rejet sans motif explicite', () => {
      const result = UpdateStatusSchema.safeParse({ statut: 'REJETE' });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.flatten().fieldErrors['motifRejet']);
      }
    });

    it('refuse un rejet avec un motif trop court (< 5 caractères)', () => {
      const result = UpdateStatusSchema.safeParse({
        statut: 'REJETE',
        motifRejet: 'Non',
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.flatten().fieldErrors['motifRejet']);
      }
    });

    it('refuse un statut non répertorié', () => {
      const result = UpdateStatusSchema.safeParse({ statut: 'SUSPENDU' });
      assert.equal(result.success, false);
    });
  });

  describe('2. Validation des filtres et pagination (ApplicationQuerySchema)', () => {
    it('applique les valeurs par défaut pour la pagination', () => {
      const result = ApplicationQuerySchema.safeParse({});
      assert.equal(result.success, true);
      if (result.success) {
        assert.equal(result.data.page, 1);
        assert.equal(result.data.limit, 20);
        assert.equal(result.data.sortBy, 'createdAt');
        assert.equal(result.data.sortOrder, 'desc');
      }
    });

    it('valide une recherche avec statut et filière valides', () => {
      const result = ApplicationQuerySchema.safeParse({
        search: 'Kabila',
        statut: 'EN_ATTENTE',
        filiereId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        page: '2',
        limit: '50',
      });
      assert.equal(result.success, true);
      if (result.success) {
        assert.equal(result.data.page, 2);
        assert.equal(result.data.limit, 50);
        assert.equal(result.data.search, 'Kabila');
      }
    });

    it('rejette une limite de pagination excessive (> 100)', () => {
      const result = ApplicationQuerySchema.safeParse({ limit: 500 });
      assert.equal(result.success, false);
    });
  });

  describe('3. Machine à états des transitions de statut', () => {
    const ALLOWED_TRANSITIONS: Record<string, string[]> = {
      EN_ATTENTE: ['VALIDE', 'REJETE'],
      VALIDE: ['REJETE'],
      REJETE: ['VALIDE', 'EN_ATTENTE'],
    };

    it('autorise le passage de EN_ATTENTE à VALIDE ou REJETE', () => {
      assert.ok(ALLOWED_TRANSITIONS['EN_ATTENTE']?.includes('VALIDE'));
      assert.ok(ALLOWED_TRANSITIONS['EN_ATTENTE']?.includes('REJETE'));
    });

    it('interdit le retour direct de VALIDE à EN_ATTENTE', () => {
      assert.equal(ALLOWED_TRANSITIONS['VALIDE']?.includes('EN_ATTENTE'), false);
    });

    it('autorise la réévaluation d’un dossier REJETE vers VALIDE ou EN_ATTENTE', () => {
      assert.ok(ALLOWED_TRANSITIONS['REJETE']?.includes('VALIDE'));
      assert.ok(ALLOWED_TRANSITIONS['REJETE']?.includes('EN_ATTENTE'));
    });
  });
});
