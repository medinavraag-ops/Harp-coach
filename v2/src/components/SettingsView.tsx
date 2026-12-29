import type { AppData } from '../types'
import { wakeLockMessage, type WakeLockStatus } from '../lib/wakeLock'

interface SettingsViewProps {
  data: AppData
  notice: string
  wakeLockStatus: WakeLockStatus
  onNameChange: (name: string) => void
  onWakeLockChange: (enabled: boolean) => void
  onExport: () => void
  onImport: (file: File) => void
  onImportLegacy: () => void
  onReset: () => void
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'date inconnue' : date.toLocaleString('fr-FR')
}

export function SettingsView({ data, notice, wakeLockStatus, onNameChange, onWakeLockChange, onExport, onImport, onImportLegacy, onReset }: SettingsViewProps) {
  const itemCount = Object.keys(data.progress).length
  const creationCount = data.customSongs.length + data.customLicks.length + data.customRiffs.length + data.jamLinks.length

  return (
    <div className="view settings-view">
      <div className="view-header"><div><span className="eyebrow">À toi de garder la main</span><h2>Réglages & sauvegarde</h2><p>Tes données restent locales. Le transfert entre appareils se fait par un fichier JSON.</p></div></div>

      <section className="settings-card">
        <div className="section-heading"><div><span className="eyebrow">Profil local</span><h3>Ton prénom</h3></div></div>
        <label className="field"><span>Comment veux-tu être accueilli ?</span><input value={data.settings.name} maxLength={60} onChange={event => onNameChange(event.target.value)} placeholder="Ton prénom" /></label>
      </section>

      <section className="settings-card">
        <div className="section-heading"><div><span className="eyebrow">Confort de pratique</span><h3>Écran & mise en veille</h3></div></div>
        <label className="wake-lock-setting">
          <input
            type="checkbox"
            checked={data.settings.wakeLock}
            disabled={wakeLockStatus === 'unsupported'}
            onChange={event => onWakeLockChange(event.target.checked)}
          />
          <span>
            <strong>Garder l’écran allumé dans HarpCoach</strong>
            <small>Le maintien est actif uniquement lorsque cette page est visible. Le navigateur et le mode économie d’énergie de l’appareil peuvent imposer leurs propres limites.</small>
          </span>
        </label>
        <p className="info-note" role="status">{wakeLockMessage(wakeLockStatus, data.settings.wakeLock)}</p>
      </section>

      <section className="settings-card backup-settings">
        <div className="section-heading"><div><span className="eyebrow">Multi-appareils avec GitHub</span><h3>Sauvegarde JSON</h3></div><span className="tool-icon" aria-hidden="true">⇩</span></div>
        <p>Le fichier contient ta progression, tes notes, tes chansons, tes licks, tes riffs, tes liens de jam, tes modifications et tes réglages. Il est compatible avec la V1.</p>
        <p className="info-note">Les enregistrements audio sont stockés séparément dans ce navigateur. Télécharge chaque prise depuis son exercice pour la conserver ou la transférer.</p>
        <div className="form-actions">
          <button type="button" className="button primary" onClick={onExport}>⬇ Exporter ma sauvegarde</button>
          <label className="button secondary file-button">⬆ Importer un fichier<input type="file" accept=".json,application/json" onChange={event => { const file = event.target.files?.[0]; if (file) onImport(file); event.target.value = '' }} /></label>
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
        <div className="data-summary"><span><strong>{itemCount}</strong> éléments avec progression</span><span><strong>{creationCount}</strong> créations et liens personnels</span><span>Mis à jour : {formatDate(data.updatedAt)}</span></div>
      </section>

      <section className="settings-card github-instructions">
        <span className="eyebrow">Méthode recommandée</span>
        <h3>Conserver les versions sur GitHub</h3>
        <ol className="steps-list">
          <li>Crée un dépôt <strong>privé</strong> dédié aux sauvegardes sur GitHub.</li>
          <li>Après une session, exporte le JSON puis ajoute-le ou remplace-le dans ce dépôt via le site GitHub.</li>
          <li>Sur un autre appareil, ouvre le fichier dans le dépôt, télécharge-le puis importe-le dans HarpCoach V2 Vibe.</li>
        </ol>
        <p className="info-note">Évite de modifier tes données sur deux appareils avant d’avoir transféré la dernière version. L’historique Git conserve les versions précédentes. Aucun jeton GitHub n’est demandé ni stocké par l’application.</p>
        <a className="text-link" href="https://github.com/new" target="_blank" rel="noreferrer">Créer un dépôt privé sur GitHub <span aria-hidden="true">↗</span></a>
      </section>

      <section className="settings-card">
        <span className="eyebrow">Version actuelle</span>
        <h3>Reprendre les données V1 de ce navigateur</h3>
        <p>La V2 importe automatiquement les données V1 au premier lancement. Ce bouton permet de refaire une importation manuelle. Les données V1 ne sont pas modifiées.</p>
        <button type="button" className="button secondary" onClick={onImportLegacy}>Importer les données V1</button>
      </section>

      <section className="settings-card danger-zone">
        <span className="eyebrow">Zone sensible</span>
        <h3>Réinitialiser uniquement la V2</h3>
        <p>Efface la progression et les créations stockées par la V2 sur cet appareil. Pense à exporter avant. La V1 et ses données restent intactes.</p>
        <button type="button" className="button danger" onClick={onReset}>Réinitialiser la V2</button>
      </section>

      <section className="about-card"><strong>HarpCoach V2 Vibe</strong><span>Version expérimentale · fonctionnement hors ligne · sauvegarde manuelle</span><a href="../">Ouvrir la version actuelle fonctionnelle</a></section>
    </div>
  )
}
