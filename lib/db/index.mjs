import { databaseConfig } from './config.mjs';
import { Store } from '../store.mjs';
import { migrateBusinessV3, migrateInventoryV4, migrateImportCancellationV5, migrateShippingInsuranceV6, migrateWorkbookImportV7, migrateSocialV8, migrateStockAlertsV9, migrateRuntimeIntegrationsV10, migrateAssistantV11, migrateAssistantOAuthV12, migrateAssistantWorkV13, migrateAdvertisingIntelligenceV14, migrateHekaApiV15, migratePublicationStudioV16, migrateAssistantAdvisorV17, migrateShippingCenterV18 } from './migrations.mjs';
import { migrateHekaWebhookV19, migrateSocialExperimentsV20 } from './migrations.mjs';
export async function openStore(env = process.env, { migrate = false } = {}) {
  const config = databaseConfig(env);
  const adapter = config.provider === 'sqlite'
    ? await (await import('./sqlite.mjs')).openSQLite(config.filename)
    : await (await import('./postgres.mjs')).openPostgres(config, { migrate });
  const store = new Store(adapter);
  if (!migrate) {
    try {
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=6`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de seguro de envíos v6.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=7`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de incorporación de libros v7.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=8`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración social v8.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=9`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de avisos de existencias v9.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=10`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de integraciones v10.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=11`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración del asistente v11.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=12`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración OAuth de Ali v12.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=13`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de trabajo recuperable de Ali v13.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=14`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de inteligencia publicitaria v14.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=15`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración Heka API v15.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=16`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración del estudio de publicaciones v16.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=17`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración del asesor operativo de Ali v17.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=18`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración del Centro de envíos v18.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=19`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración del webhook Heka v19.');
      }
      if (config.provider !== 'sqlite' && !await store.db.get(`SELECT version FROM ${store.t('migrations')} WHERE version=20`)) {
        throw new Error('Ejecuta npm run db:migrate antes de iniciar la aplicación: falta la migración de publicidad con hipótesis v20.');
      }
      await store.initialize();
      if (config.provider === 'sqlite') {
        await migrateBusinessV3(store);
        await migrateInventoryV4(store);
        await migrateImportCancellationV5(store);
        await migrateShippingInsuranceV6(store);
        await migrateWorkbookImportV7(store);
        await migrateSocialV8(store);
        await migrateStockAlertsV9(store);
        await migrateRuntimeIntegrationsV10(store);
        await migrateAssistantV11(store);
        await migrateAssistantOAuthV12(store);
        await migrateAssistantWorkV13(store);
        await migrateAdvertisingIntelligenceV14(store);
        await migrateHekaApiV15(store);
        await migratePublicationStudioV16(store);
        await migrateAssistantAdvisorV17(store);
        await migrateShippingCenterV18(store);
        await migrateHekaWebhookV19(store);
        await migrateSocialExperimentsV20(store);
      }
    } catch (error) { await store.close(); throw error; }
  }
  return store;
}
