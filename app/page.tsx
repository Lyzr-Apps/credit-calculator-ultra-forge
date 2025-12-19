'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart,
  Calculator,
  Loader2,
  ChevronUp,
  ChevronDown,
  Download,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Zap,
  Brain,
  Database,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent IDs from orchestrator
const MANAGER_AGENT_ID = '69457640f6d93e181164ecbf'
const ARCHITECTURE_ANALYZER_ID = '6945762ed9c1eef9bdbd43ec'
const COST_CALCULATOR_ID = '6945763778787390cded8749'

// TypeScript Interfaces for API Response
interface ArchitectureData {
  agent_count: number
  agent_types: string[]
  knowledge_bases: number
  tools: number
  complexity_score: number
  description: string
}

interface ResourceBreakdownItem {
  resource: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface TokenEstimate {
  input_tokens: number
  output_tokens: number
  input_price: number
  output_price: number
  total_tokens_cost: number
}

interface TotalCostData {
  per_interaction: number
  monthly_total: number
  annual_total: number
  cost_breakdown: {
    architecture: number
    tokens: number
    resources: number
  }
}

interface CalculatorResponse {
  status: 'success' | 'error'
  architecture: ArchitectureData
  resource_breakdown: ResourceBreakdownItem[]
  token_estimation: TokenEstimate
  total_cost: TotalCostData
  message?: string
  error?: string
}

interface APIResponse {
  success: boolean
  response: CalculatorResponse | string
  raw_response: string
  agent_id: string
  user_id: string
  session_id: string
  timestamp: string
  error?: string
  details?: string
}

// Input Form Component
function InputForm({
  problemStatement,
  setProblemStatement,
  modelTier,
  setModelTier,
  monthlyInteractions,
  setMonthlyInteractions,
  onCalculate,
  onReset,
  isLoading,
  hasError,
}: {
  problemStatement: string
  setProblemStatement: (value: string) => void
  modelTier: string
  setModelTier: (value: string) => void
  monthlyInteractions: number
  setMonthlyInteractions: (value: number) => void
  onCalculate: () => void
  onReset: () => void
  isLoading: boolean
  hasError: boolean
}) {
  const isFormValid =
    problemStatement.trim().length >= 50 &&
    modelTier &&
    monthlyInteractions > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-gray-700">
        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700">
          <Calculator className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">
            Lyzr Credit Calculator
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Transform problems into intelligent agent architectures
          </p>
        </div>
      </div>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Problem Statement</CardTitle>
          <CardDescription className="text-gray-400">
            Describe your business problem or use case (minimum 50 characters)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="Describe the problem you want to solve with AI agents..."
            className={cn(
              'min-h-32 bg-gray-800 border-gray-700 text-white placeholder-gray-500 resize-none',
              hasError && problemStatement.trim().length < 50
                ? 'border-red-500'
                : ''
            )}
          />
          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              {problemStatement.length} characters
            </p>
            {problemStatement.trim().length >= 50 && (
              <Badge variant="outline" className="bg-green-900 border-green-700 text-green-300">
                <CheckCircle size={12} className="mr-1" />
                Valid
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Model Selection</CardTitle>
          <CardDescription className="text-gray-400">
            Choose the AI model tier for your solution
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={modelTier} onValueChange={setModelTier}>
            <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
              <SelectValue placeholder="Select a model tier" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="gpt5-flagship" className="text-white">
                GPT-5 (Flagship) - Maximum Performance
              </SelectItem>
              <SelectItem value="gpt5-mini" className="text-white">
                GPT-5 Mini (Standard) - Balanced Performance
              </SelectItem>
              <SelectItem value="gpt5-nano" className="text-white">
                GPT-5 Nano (Economy) - Cost Effective
              </SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Monthly Interactions</CardTitle>
          <CardDescription className="text-gray-400">
            Expected number of interactions per month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setMonthlyInteractions(Math.max(1, monthlyInteractions - 100))
              }
              className="border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white"
              disabled={monthlyInteractions <= 1}
            >
              <ChevronDown size={16} />
            </Button>
            <Input
              type="number"
              min="1"
              value={monthlyInteractions}
              onChange={(e) =>
                setMonthlyInteractions(Math.max(1, parseInt(e.target.value) || 1))
              }
              className="text-center bg-gray-800 border-gray-700 text-white font-mono"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setMonthlyInteractions(monthlyInteractions + 100)
              }
              className="border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              <ChevronUp size={16} />
            </Button>
            <span className="text-sm text-gray-400 ml-2">interactions/month</span>
          </div>
        </CardContent>
      </Card>

      {hasError && (
        <Card className="bg-red-900 border-red-800">
          <CardContent className="pt-4 flex items-start gap-3">
            <AlertTriangle className="text-red-300 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-red-100 text-sm">
              Please fill in all required fields correctly before calculating.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Button
          onClick={onCalculate}
          disabled={!isFormValid || isLoading}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-6 text-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 animate-spin" size={18} />
              Calculating...
            </>
          ) : (
            <>
              <Zap className="mr-2" size={18} />
              Calculate Estimate
            </>
          )}
        </Button>
        <Button
          onClick={onReset}
          variant="outline"
          disabled={isLoading}
          className="border-gray-700 text-gray-300 hover:bg-gray-800"
        >
          <RotateCcw size={18} className="mr-2" />
          Reset
        </Button>
      </div>
    </div>
  )
}

// Architecture Card Component
function ArchitectureCard({
  data,
}: {
  data: ArchitectureData
}) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Brain size={20} className="text-blue-400" />
          Agent Architecture
        </CardTitle>
        <CardDescription className="text-gray-400">
          Intelligent system composition
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Agents</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">
              {data.agent_count}
            </p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Knowledge Bases</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">
              {data.knowledge_bases}
            </p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Tools</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">
              {data.tools}
            </p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Complexity</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">
              {data.complexity_score.toFixed(1)}
            </p>
          </div>
        </div>
        {data.agent_types && data.agent_types.length > 0 && (
          <div className="mt-4">
            <p className="text-gray-400 text-sm mb-2">Agent Types</p>
            <div className="flex flex-wrap gap-2">
              {data.agent_types.map((type, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="bg-blue-900 border-blue-700 text-blue-300"
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {data.description && (
          <p className="text-gray-300 text-sm mt-4">{data.description}</p>
        )}
      </CardContent>
    </Card>
  )
}

// Resource Breakdown Table Component
function ResourceBreakdownTable({
  items,
}: {
  items: ResourceBreakdownItem[]
}) {
  const total = items.reduce((sum, item) => sum + item.subtotal, 0)

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Database size={20} className="text-blue-400" />
          Resource Breakdown
        </CardTitle>
        <CardDescription className="text-gray-400">
          Detailed cost analysis per interaction
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-700 hover:bg-transparent">
                <TableHead className="text-gray-400">Resource</TableHead>
                <TableHead className="text-gray-400 text-right">Quantity</TableHead>
                <TableHead className="text-gray-400 text-right">Unit Price</TableHead>
                <TableHead className="text-gray-400 text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow
                  key={idx}
                  className="border-gray-700 hover:bg-gray-800"
                >
                  <TableCell className="text-white font-medium">
                    {item.resource}
                  </TableCell>
                  <TableCell className="text-gray-300 text-right font-mono">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-gray-300 text-right font-mono">
                    ${item.unit_price.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-blue-400 text-right font-mono font-semibold">
                    ${item.subtotal.toFixed(4)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="border-gray-700 bg-gray-800 font-semibold">
                <TableCell colSpan={3} className="text-white">
                  Total per Interaction
                </TableCell>
                <TableCell className="text-blue-400 text-right font-mono">
                  ${total.toFixed(4)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

// Token Estimation Card Component
function TokenEstimationCard({
  data,
}: {
  data: TokenEstimate
}) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Zap size={20} className="text-blue-400" />
          Token Estimation
        </CardTitle>
        <CardDescription className="text-gray-400">
          Model inference costs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Input Tokens</p>
            <p className="text-2xl font-bold text-white mt-1">
              {data.input_tokens.toLocaleString()}
            </p>
            <p className="text-gray-500 text-xs mt-2">
              ${data.input_price.toFixed(4)}
            </p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <p className="text-gray-400 text-sm">Output Tokens</p>
            <p className="text-2xl font-bold text-white mt-1">
              {data.output_tokens.toLocaleString()}
            </p>
            <p className="text-gray-500 text-xs mt-2">
              ${data.output_price.toFixed(4)}
            </p>
          </div>
        </div>
        <div className="mt-4 p-3 bg-blue-900 rounded-lg border border-blue-700">
          <p className="text-gray-300 text-sm">Total Tokens Cost</p>
          <p className="text-2xl font-bold text-blue-300 mt-1 font-mono">
            ${data.total_tokens_cost.toFixed(4)}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// Total Cost Card Component
function TotalCostCard({
  data,
  monthlyInteractions,
}: {
  data: TotalCostData
  monthlyInteractions: number
}) {
  return (
    <Card className="bg-gradient-to-br from-blue-900 to-blue-800 border-blue-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <BarChart size={20} className="text-blue-300" />
          Total Cost Estimate
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-blue-200 text-sm">Per Interaction</p>
            <p className="text-4xl font-bold text-white mt-2 font-mono">
              ${data.per_interaction.toFixed(4)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-700">
            <div>
              <p className="text-blue-200 text-sm">Monthly Cost</p>
              <p className="text-2xl font-bold text-blue-100 mt-1 font-mono">
                ${data.monthly_total.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-blue-200 text-sm">Annual Cost</p>
              <p className="text-2xl font-bold text-blue-100 mt-1 font-mono">
                ${data.annual_total.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-blue-700">
            <p className="text-blue-200 text-sm mb-3">Cost Breakdown</p>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Architecture</span>
                <span className="font-mono text-white">
                  ${data.cost_breakdown.architecture.toFixed(4)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Tokens</span>
                <span className="font-mono text-white">
                  ${data.cost_breakdown.tokens.toFixed(4)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Resources</span>
                <span className="font-mono text-white">
                  ${data.cost_breakdown.resources.toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Results Panel Component
function ResultsPanel({
  response,
  isLoading,
  monthlyInteractions,
}: {
  response: CalculatorResponse | null
  isLoading: boolean
  monthlyInteractions: number
}) {
  if (isLoading) {
    return (
      <Card className="bg-gray-900 border-gray-800 h-96 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-400 mx-auto mb-4" size={40} />
          <p className="text-gray-300 font-medium">
            Analyzing your problem statement...
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Designing optimal agent architecture
          </p>
        </div>
      </Card>
    )
  }

  if (!response) {
    return (
      <Card className="bg-gray-900 border-gray-800 h-96 flex items-center justify-center">
        <div className="text-center">
          <BarChart className="text-gray-600 mx-auto mb-4" size={40} />
          <p className="text-gray-400 font-medium">
            Your cost estimate will appear here
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Fill out the form and click Calculate to get started
          </p>
        </div>
      </Card>
    )
  }

  if (response.status === 'error') {
    return (
      <Card className="bg-red-900 border-red-800">
        <CardHeader>
          <CardTitle className="text-red-100 flex items-center gap-2">
            <AlertTriangle size={20} />
            Calculation Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-100">
            {response.error || 'Failed to calculate estimate'}
          </p>
          {response.message && (
            <p className="text-red-200 text-sm mt-2">{response.message}</p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <ArchitectureCard data={response.architecture} />
      <ResourceBreakdownTable items={response.resource_breakdown} />
      <TokenEstimationCard data={response.token_estimation} />
      <TotalCostCard
        data={response.total_cost}
        monthlyInteractions={monthlyInteractions}
      />

      <Button className="w-full bg-gray-800 hover:bg-gray-700 text-white border border-gray-700">
        <Download size={18} className="mr-2" />
        Export as PDF
      </Button>
    </div>
  )
}

// Main Page Component
export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [modelTier, setModelTier] = useState('gpt5-mini')
  const [monthlyInteractions, setMonthlyInteractions] = useState(1000)
  const [response, setResponse] = useState<CalculatorResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  const handleCalculate = async () => {
    // Validation
    if (
      problemStatement.trim().length < 50 ||
      !modelTier ||
      monthlyInteractions <= 0
    ) {
      setHasError(true)
      return
    }

    setHasError(false)
    setIsLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: `Please analyze this problem statement and create an optimal agent architecture with cost estimate:

Problem: ${problemStatement}

Model Tier: ${modelTier}
Monthly Interactions: ${monthlyInteractions}

Provide the response in this JSON format:
{
  "status": "success",
  "architecture": {
    "agent_count": number,
    "agent_types": [string],
    "knowledge_bases": number,
    "tools": number,
    "complexity_score": number,
    "description": "brief description"
  },
  "resource_breakdown": [
    {"resource": "string", "quantity": number, "unit_price": number, "subtotal": number}
  ],
  "token_estimation": {
    "input_tokens": number,
    "output_tokens": number,
    "input_price": number,
    "output_price": number,
    "total_tokens_cost": number
  },
  "total_cost": {
    "per_interaction": number,
    "monthly_total": number,
    "annual_total": number,
    "cost_breakdown": {
      "architecture": number,
      "tokens": number,
      "resources": number
    }
  }
}`,
        }),
      })

      const data: APIResponse = await res.json()

      if (data.success) {
        let calculatorResponse: CalculatorResponse

        if (typeof data.response === 'string') {
          try {
            calculatorResponse = JSON.parse(data.response)
          } catch {
            calculatorResponse = {
              status: 'error',
              architecture: {
                agent_count: 0,
                agent_types: [],
                knowledge_bases: 0,
                tools: 0,
                complexity_score: 0,
                description: '',
              },
              resource_breakdown: [],
              token_estimation: {
                input_tokens: 0,
                output_tokens: 0,
                input_price: 0,
                output_price: 0,
                total_tokens_cost: 0,
              },
              total_cost: {
                per_interaction: 0,
                monthly_total: 0,
                annual_total: 0,
                cost_breakdown: {
                  architecture: 0,
                  tokens: 0,
                  resources: 0,
                },
              },
              error: 'Failed to parse response',
              message: data.raw_response || 'Unknown error',
            }
          }
        } else {
          calculatorResponse = data.response as CalculatorResponse
        }

        setResponse(calculatorResponse)
      } else {
        setResponse({
          status: 'error',
          architecture: {
            agent_count: 0,
            agent_types: [],
            knowledge_bases: 0,
            tools: 0,
            complexity_score: 0,
            description: '',
          },
          resource_breakdown: [],
          token_estimation: {
            input_tokens: 0,
            output_tokens: 0,
            input_price: 0,
            output_price: 0,
            total_tokens_cost: 0,
          },
          total_cost: {
            per_interaction: 0,
            monthly_total: 0,
            annual_total: 0,
            cost_breakdown: {
              architecture: 0,
              tokens: 0,
              resources: 0,
            },
          },
          error: data.error || 'Unknown error',
          message: data.details || '',
        })
      }
    } catch (error) {
      setResponse({
        status: 'error',
        architecture: {
          agent_count: 0,
          agent_types: [],
          knowledge_bases: 0,
          tools: 0,
          complexity_score: 0,
          description: '',
        },
        resource_breakdown: [],
        token_estimation: {
          input_tokens: 0,
          output_tokens: 0,
          input_price: 0,
          output_price: 0,
          total_tokens_cost: 0,
        },
        total_cost: {
          per_interaction: 0,
          monthly_total: 0,
          annual_total: 0,
          cost_breakdown: {
            architecture: 0,
            tokens: 0,
            resources: 0,
          },
        },
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement('')
    setModelTier('gpt5-mini')
    setMonthlyInteractions(1000)
    setResponse(null)
    setHasError(false)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Input Form */}
          <div className="lg:col-span-1">
            <InputForm
              problemStatement={problemStatement}
              setProblemStatement={setProblemStatement}
              modelTier={modelTier}
              setModelTier={setModelTier}
              monthlyInteractions={monthlyInteractions}
              setMonthlyInteractions={setMonthlyInteractions}
              onCalculate={handleCalculate}
              onReset={handleReset}
              isLoading={isLoading}
              hasError={hasError}
            />
          </div>

          {/* Right Column - Results Panel */}
          <div className="lg:col-span-2">
            <ResultsPanel
              response={response}
              isLoading={isLoading}
              monthlyInteractions={monthlyInteractions}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
