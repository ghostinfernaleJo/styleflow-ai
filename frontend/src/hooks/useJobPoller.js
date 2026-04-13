import { useState, useEffect, useRef } from 'react'
import { jobsAPI } from '../services/api'

export function useJobPoller(jobId) {
  const [job, setJob] = useState(null)
  const intervalRef   = useRef(null)

  useEffect(() => {
    if (!jobId) return
    intervalRef.current = setInterval(async () => {
      try {
        const { data } = await jobsAPI.get(jobId)
        setJob(data)
        if (data.status === 'done' || data.status === 'error') {
          clearInterval(intervalRef.current)
        }
      } catch {
        clearInterval(intervalRef.current)
      }
    }, 3000)
    return () => clearInterval(intervalRef.current)
  }, [jobId])

  return job
}
