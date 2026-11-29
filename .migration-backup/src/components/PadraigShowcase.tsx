'use client'

import Image from 'next/image'
import AudioPlayer from '@/components/AudioPlayer'
import type { PlayerTrack } from '@/context/PlayerContext'
import styles from './PadraigShowcase.module.css'

interface PadraigShowcaseProps {
  track: PlayerTrack
}

export default function PadraigShowcase({ track }: PadraigShowcaseProps) {
  return (
    <section id="padraig-showcase" className={styles.showcase} aria-labelledby="padraig-showcase-title">
      <div className={styles.inner}>
        <div className={styles.artistPanel}>
          <Image
            className={styles.portrait}
            src="/images/padraig-hudges.jpg"
            alt="Padraig Hudges"
            fill
            priority
            sizes="(max-width: 720px) 100vw, 42vw"
          />
          <div className={styles.portraitShade} />
          <div className={styles.artistText}>
            <span className={styles.kicker}>Artist spotlight</span>
            <h2 id="padraig-showcase-title">Padraig<br />Hudges</h2>
          </div>
          <span className={styles.frameMark} aria-hidden="true" />
        </div>

        <div className={styles.trackPanel}>
          <div className={styles.heading}>
            <span className={styles.sectionLabel}>On Musica Republica</span>
            <p className={styles.intro}>A track to turn up.</p>
          </div>

          <div className={styles.artworkWrap}>
            <Image
              className={styles.artwork}
              src="/images/make-me-roar.jpg"
              alt="Make Me Roar cover artwork"
              fill
              sizes="(max-width: 720px) 100vw, 54vw"
            />
            <div className={styles.artworkCaption}>
              <span className={styles.captionText}>Padraig Hudges</span>
            </div>
          </div>

          <div className={styles.trackInfo}>
            <div className={styles.trackTitle}>
              <span className={styles.trackLabel}>Featured track</span>
              <h3>Make Me Roar</h3>
            </div>
            <div className={styles.player}>
              <AudioPlayer track={track} large fullPlayback />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
