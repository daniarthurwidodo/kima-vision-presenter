import { Clock } from '../../components/Clock/Clock'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { useOutput } from '../../shared/useOutput'
import './stageScreen.css'

// For the people on stage: what is showing, what comes next and the time. No backgrounds.
export function StageScreen() {
  const { text } = useOutput()

  return (
    <div className="stage">
      <div className="stage-current" data-testid="stage-current">
        <SlideCanvas text={text?.content} />
      </div>
      <div className="stage-next" data-testid="stage-next">
        <SlideCanvas text={text?.next} />
      </div>
      <Clock />
    </div>
  )
}
