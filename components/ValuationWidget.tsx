"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Slider } from "@/components/ui/slider"

export function ValuationWidget() {
  const [year, setYear] = useState(2024)

  const futurism = (year - 2024) / (2030 - 2024)

  const formatValue = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value)
  }

  const currentValue = 1_250_000_000_000 * (1 + futurism * 1.5)

  return (
    <div className="w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-md p-6">
      <div className="flex justify-between items-baseline mb-4">
        <motion.div
          className="text-sm text-slate-500 dark:text-slate-400"
          animate={{ opacity: 1 - futurism * 0.8 }}
        >
          Current Value
        </motion.div>
        <motion.div
          className="text-sm text-slate-500 dark:text-slate-400"
          animate={{ opacity: futurism * 0.8 }}
          style={{ position: 'absolute' }}
        >
          Projected Market Cap
        </motion.div>
        <div className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {formatValue(currentValue)}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs font-mono text-slate-400">2024</span>
        <Slider
          defaultValue={[2024]}
          min={2024}
          max={2030}
          step={1}
          onValueChange={([value]) => setYear(value)}
        />
        <span className="text-xs font-mono text-slate-400">2030</span>
      </div>
    </div>
  )
}
