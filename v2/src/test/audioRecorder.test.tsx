import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AudioRecorder } from '../components/AudioRecorder'

describe('enregistreur de pratique', () => {
  it('reste fermé par défaut sans accéder au micro au rendu', () => {
    const html = renderToString(<AudioRecorder exerciseId="impro-maison" exerciseTitle="Trouve ta note maison" />)
    expect(html).toContain('Enregistrer ma pratique')
    expect(html).not.toContain('Démarrer l’enregistrement')
    expect(html).not.toContain('<audio')
  })

  it('affiche les contrôles et les informations locales lorsqu’il est ouvert', () => {
    const html = renderToString(<AudioRecorder exerciseId="impro-maison" exerciseTitle="Trouve ta note maison" initialOpen />)
    expect(html).toContain('Démarrer l’enregistrement')
    expect(html).toContain('0:00')
    expect(html).toContain('Aucune prise pour cet exercice')
    expect(html).toContain('stockées dans ce navigateur')
    expect(html).toContain('HTTPS et ton autorisation')
    expect(html).not.toContain('<audio')
    expect(html).not.toContain('Micro actif')
  })

  it('utilise une clé et un message spécifiques pour une chanson', () => {
    const html = renderToString(
      <AudioRecorder exerciseId="song-s1" exerciseTitle="Mannish Boy" emptyMessage="Aucune prise pour cette chanson." initialOpen />
    )
    expect(html).toContain('aria-controls="recorder-song-s1"')
    expect(html).toContain('id="recorder-song-s1"')
    expect(html).toContain('Aucune prise pour cette chanson.')
    expect(html).toContain('Masquer l’enregistreur de Mannish Boy')
    expect(html).not.toContain('<audio')
  })
})
