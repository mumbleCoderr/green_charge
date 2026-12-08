export type Scene = 'home' | 'mix' | 'window' | 'chargers' | 'book' | 'reservations' | 'auth'

type SceneImage = {
  id: Scene
  src: string
  position?: string
}

const SCENES: SceneImage[] = [
  { id: 'home', src: '/images/wind-turbine.jpg', position: '50% 40%' },
  { id: 'mix', src: '/images/solar-meadow.jpg' },
  { id: 'window', src: '/images/forest-road.jpg' },
  { id: 'chargers', src: '/images/ev-green-wall.jpg', position: '30% 50%' },
  { id: 'book', src: '/images/ev-plug.jpg', position: '60% 50%' },
  { id: 'reservations', src: '/images/ev-forest.jpg', position: '20% 70%' },
  { id: 'auth', src: '/images/wind-turbine.jpg' },
]

type BackgroundStageProps = {
  scene: Scene
}

// Full-screen photos stacked behind the page; the active one fades in and settles from a slight zoom.
function BackgroundStage({ scene }: BackgroundStageProps) {
  return (
    <div className="stage" aria-hidden="true">
      {SCENES.map((image) => (
        <div key={image.id} data-scene={image.id} className={`scene scene-${image.id} ${image.id === scene ? 'active' : ''}`}>
          <img src={image.src} alt="" style={{ objectPosition: image.position }} />
        </div>
      ))}
    </div>
  )
}

export default BackgroundStage
