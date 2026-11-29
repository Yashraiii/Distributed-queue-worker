import { MetricBar } from './MetricBar'
import { JobCreator } from './jobCreator'
import { LiveEvent } from './LiveEventFeed'
import { JobsTable } from './JobsTable'
import './App.css'

const App = ()=>{
  return(
    <div>
      <MetricBar></MetricBar>
      <JobCreator></JobCreator>
      <LiveEvent></LiveEvent>
      <JobsTable></JobsTable>
    </div>
  )
}

export default App
