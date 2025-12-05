"use client"

import * as React from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

const networks = [
  { name: "Ethereum", id: "eth" },
  { name: "Solana", id: "sol" },
  { name: "Polygon", id: "matic" },
  { name: "Arbitrum", id: "arb" },
]

type NetworkHealth = {
  [key: string]: 'good' | 'average' | 'poor';
}

export function NetworkSelector() {
  const [healthStatus, setHealthStatus] = React.useState<NetworkHealth>({});

  React.useEffect(() => {
    const statuses: NetworkHealth = {};
    const healthLevels: ('good' | 'average' | 'poor')[] = ['good', 'average', 'poor'];
    networks.forEach(network => {
      statuses[network.id] = healthLevels[Math.floor(Math.random() * 3)];
    });
    setHealthStatus(statuses);
  }, []);


  return (
    <Select defaultValue="eth">
      <SelectTrigger className="w-[180px] font-headline">
        <SelectValue placeholder="Select network" />
      </SelectTrigger>
      <SelectContent>
        {networks.map((network) => (
          <SelectItem key={network.id} value={network.id}>
            <div className="flex items-center gap-2">
              <span className={cn(
                "h-2 w-2 rounded-full",
                healthStatus[network.id] === 'good' && 'bg-green-500',
                healthStatus[network.id] === 'average' && 'bg-yellow-500',
                healthStatus[network.id] === 'poor' && 'bg-red-500',
              )} />
              <span>{network.name}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
