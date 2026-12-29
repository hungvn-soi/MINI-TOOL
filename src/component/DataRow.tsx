import { useEffect, useState } from 'react'
import { CalendarDays, Check, Copy } from 'lucide-react'

interface IDataRow {
  label: string
  value: number
  isCoppy?: boolean
}

const DataRow = ({ label, value, isCoppy = false }: IDataRow) => {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 4000)
    return () => clearTimeout(timer) // dọn timer khi component bị gỡ
  }, [copied])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(String(value))
    setCopied(true)
  }

  return (
    <div className={`grid items-center ${isCoppy ? 'grid-cols-[55fr_35fr_10fr]' : 'grid-cols-[60fr_40fr]'}`}>
      <div className='flex items-center gap-1'>
        <CalendarDays />
        {label}:
      </div>

      <div className='text-center font-bold text-2xl text-blue-500'>{value}</div>

      {isCoppy && (
        <button type='button' onClick={handleCopy} className='cursor-pointer' title='Copy'>
          {copied
            ? <Check className='text-green-500' />
            : <Copy className='hover:text-blue-400' />}
        </button>
      )}
    </div>
  )
}

export default DataRow