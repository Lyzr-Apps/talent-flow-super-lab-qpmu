'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSearch, FiUsers, FiClipboard, FiCalendar, FiBarChart2, FiDollarSign, FiHome, FiRefreshCw, FiCheck, FiX, FiChevronDown, FiChevronUp, FiUser, FiMail, FiClock, FiMapPin, FiBriefcase, FiStar, FiTrendingUp, FiAlertCircle, FiArrowRight, FiLoader, FiPlus } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'

// ─── AGENT IDS ─────────────────────────────────────────────────────
const AGENT_SOURCING = '69a07ab43a887d899042b213'
const AGENT_MATCHING = '69a07b463d02513103740050'
const AGENT_EVALUATION = '69a07ab5151d9793b6f2d082'
const AGENT_SCHEDULER = '69a07ae337338bab9db7e009'
const AGENT_ANALYSIS = '69a07b463d02513103740052'
const AGENT_COMPENSATION = '69a07ab66e827eaf7ecbd009'
const AGENT_PIPELINE = '69a07ab637338bab9db7e006'

// ─── THEME VARS ────────────────────────────────────────────────────
const THEME_VARS: Record<string, string> = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--destructive': '0 84% 60%',
  '--ring': '222 47% 11%',
  '--chart-1': '12 76% 61%',
  '--chart-2': '173 58% 39%',
  '--chart-3': '197 37% 24%',
  '--chart-4': '43 74% 66%',
  '--chart-5': '27 87% 67%',
  '--radius': '0.875rem',
}

// ─── TYPES ─────────────────────────────────────────────────────────
interface SourcingCandidate {
  name: string
  current_title: string
  current_company: string
  skills: string[]
  years_experience: number
  relevance_score: number
  match_summary: string
  location: string
}
interface SourcingResponse {
  candidates: SourcingCandidate[]
  search_summary: string
  total_found: number
}
interface MatchingRanking {
  rank: number
  candidate_name: string
  overall_score: number
  skills_match: number
  experience_fit: number
  cultural_alignment: number
  top_strengths: string[]
  potential_gaps: string[]
  justification: string
}
interface MatchingResponse {
  rankings: MatchingRanking[]
  matching_summary: string
  role_analyzed: string
}
interface ScreeningQuestion {
  question_number: number
  question: string
  category: string
  evaluation: string
  score: number
}
interface EvalScores {
  technical_score: number
  communication_score: number
  problem_solving_score: number
  experience_relevance_score: number
  overall_suitability: number
}
interface EvaluationResponse {
  candidate_name: string
  screening_questions: ScreeningQuestion[]
  scores: EvalScores
  strengths: string[]
  concerns: string[]
  recommendation: string
  confidence_level: string
}
interface ScheduledInterview {
  candidate_name: string
  interviewer_email: string
  scheduled_time: string
  duration: string
  meeting_link: string
  calendar_event_id: string
  confirmation_sent: boolean
}
interface EmailConfirmation {
  recipient: string
  status: string
}
interface SchedulerResponse {
  scheduling_status: string
  scheduled_interviews: ScheduledInterview[]
  email_confirmations: EmailConfirmation[]
  notes: string
}
interface EvalDimension {
  score: number
  feedback: string
}
interface AnalysisEvaluation {
  communication_skills: EvalDimension
  technical_depth: EvalDimension
  cultural_alignment: EvalDimension
  problem_solving: EvalDimension
  leadership_potential: EvalDimension
}
interface AnalysisResponse {
  candidate_name: string
  evaluation: AnalysisEvaluation
  overall_recommendation: string
  confidence_score: number
  key_highlights: string[]
  areas_of_concern: string[]
  summary: string
}
interface RecommendedOffer {
  base_salary: number
  signing_bonus: number
  annual_bonus_percentage: number
  equity_value: number
  total_compensation: number
  market_percentile: number
}
interface CompensationResponse {
  candidate_name: string
  role_title: string
  recommended_offer: RecommendedOffer
  market_analysis: string
  negotiation_talking_points: string[]
  counter_offer_strategies: string[]
  benefits_included: string[]
  budget_utilization: string
}
interface PipelineSummary {
  total_candidates: number
  sourced: number
  matched: number
  evaluated: number
  interviewed: number
  offered: number
}
interface StageDetail {
  stage: string
  count: number
  conversion_rate: string
  avg_time_in_stage: string
  status: string
}
interface PipelineResponse {
  pipeline_summary: PipelineSummary
  stage_details: StageDetail[]
  bottlenecks: string[]
  recommendations: string[]
  urgent_items: string[]
  overall_health: string
}

type TabId = 'dashboard' | 'sourcing' | 'matching' | 'evaluation' | 'scheduling' | 'analysis' | 'offer'

// ─── SAMPLE DATA ───────────────────────────────────────────────────
const SAMPLE_SOURCING: SourcingResponse = {
  candidates: [
    { name: 'Sarah Chen', current_title: 'Senior Software Engineer', current_company: 'Meta', skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'AWS'], years_experience: 7, relevance_score: 94, match_summary: 'Strong full-stack background with leadership experience in large-scale applications. Excellent cultural fit indicators.', location: 'San Francisco, CA' },
    { name: 'Marcus Williams', current_title: 'Staff Engineer', current_company: 'Stripe', skills: ['Python', 'Go', 'Kubernetes', 'PostgreSQL', 'Microservices'], years_experience: 9, relevance_score: 89, match_summary: 'Deep infrastructure expertise with proven ability to scale systems. Strong technical leadership track record.', location: 'New York, NY' },
    { name: 'Priya Patel', current_title: 'Engineering Manager', current_company: 'Google', skills: ['Java', 'System Design', 'Team Leadership', 'Agile', 'Cloud Architecture'], years_experience: 11, relevance_score: 87, match_summary: 'Experienced engineering leader with hands-on technical skills. Has managed teams of 15+ engineers.', location: 'Seattle, WA' },
    { name: 'James O\'Connor', current_title: 'Full Stack Developer', current_company: 'Shopify', skills: ['Ruby', 'React', 'Redis', 'Docker', 'CI/CD'], years_experience: 5, relevance_score: 82, match_summary: 'Strong product-minded engineer with e-commerce domain expertise. Rapid growth trajectory.', location: 'Austin, TX' },
  ],
  search_summary: 'Found 4 highly qualified candidates matching Senior Full Stack Engineer requirements across LinkedIn, GitHub, and internal referral networks.',
  total_found: 4,
}

const SAMPLE_MATCHING: MatchingResponse = {
  rankings: [
    { rank: 1, candidate_name: 'Sarah Chen', overall_score: 94, skills_match: 96, experience_fit: 92, cultural_alignment: 95, top_strengths: ['Deep React/TypeScript expertise', 'Leadership experience', 'Strong communication'], potential_gaps: ['Limited backend infrastructure experience'], justification: 'Sarah\'s extensive frontend expertise combined with growing backend skills makes her the strongest match for this full-stack role.' },
    { rank: 2, candidate_name: 'Marcus Williams', overall_score: 89, skills_match: 85, experience_fit: 93, cultural_alignment: 88, top_strengths: ['Infrastructure expertise', 'Scalability experience', 'Mentoring ability'], potential_gaps: ['Frontend skills need assessment', 'No React experience listed'], justification: 'Marcus brings deep backend expertise that would strengthen the team, though frontend skills need validation.' },
    { rank: 3, candidate_name: 'Priya Patel', overall_score: 87, skills_match: 80, experience_fit: 95, cultural_alignment: 86, top_strengths: ['Management experience', 'System design', 'Cross-functional leadership'], potential_gaps: ['May be overqualified for IC role', 'Hands-on coding currency unclear'], justification: 'Excellent leadership background but may prefer management track over individual contributor work.' },
  ],
  matching_summary: 'All 3 candidates show strong potential. Sarah Chen leads with the best skills-to-role alignment. Consider panel interviews for top 2.',
  role_analyzed: 'Senior Full Stack Engineer',
}

const SAMPLE_EVALUATION: EvaluationResponse = {
  candidate_name: 'Sarah Chen',
  screening_questions: [
    { question_number: 1, question: 'Describe a complex React application you architected from scratch. What were the key technical decisions?', category: 'Technical', evaluation: 'Demonstrated deep understanding of component architecture, state management patterns, and performance optimization strategies.', score: 9 },
    { question_number: 2, question: 'How do you approach mentoring junior developers while maintaining your own technical output?', category: 'Leadership', evaluation: 'Showed strong mentoring philosophy with concrete examples of pair programming and code review practices.', score: 8 },
    { question_number: 3, question: 'Walk us through a production incident you resolved. What was your debugging approach?', category: 'Problem Solving', evaluation: 'Excellent systematic approach to debugging with strong emphasis on monitoring and prevention.', score: 9 },
  ],
  scores: { technical_score: 91, communication_score: 88, problem_solving_score: 90, experience_relevance_score: 93, overall_suitability: 91 },
  strengths: ['Exceptional React/TypeScript proficiency', 'Strong architectural thinking', 'Proven mentoring and leadership skills', 'Excellent communication and collaboration'],
  concerns: ['Limited experience with Go/Rust backend services', 'No direct experience with our specific tech stack version'],
  recommendation: 'Strong Hire',
  confidence_level: 'High',
}

const SAMPLE_SCHEDULER: SchedulerResponse = {
  scheduling_status: 'Successfully scheduled',
  scheduled_interviews: [
    { candidate_name: 'Sarah Chen', interviewer_email: 'john.smith@company.com', scheduled_time: '2025-02-28T10:00:00-08:00', duration: '60 minutes', meeting_link: 'https://meet.google.com/abc-defg-hij', calendar_event_id: 'evt_12345', confirmation_sent: true },
  ],
  email_confirmations: [
    { recipient: 'sarah.chen@email.com', status: 'Sent' },
    { recipient: 'john.smith@company.com', status: 'Sent' },
  ],
  notes: 'Interview scheduled during mutual availability window. Calendar event created with video conferencing link. Confirmation emails sent to all participants.',
}

const SAMPLE_ANALYSIS: AnalysisResponse = {
  candidate_name: 'Sarah Chen',
  evaluation: {
    communication_skills: { score: 9, feedback: 'Sarah communicated ideas clearly and concisely. She structured responses well, used appropriate technical terminology, and actively listened to follow-up questions.' },
    technical_depth: { score: 9, feedback: 'Demonstrated deep expertise in React ecosystem, state management, and performance optimization. Showed strong understanding of system design principles.' },
    cultural_alignment: { score: 8, feedback: 'Values align well with company culture. Shows collaborative mindset and growth orientation. May need time to adapt to our specific team dynamics.' },
    problem_solving: { score: 9, feedback: 'Excellent analytical approach. Broke down complex problems systematically and considered edge cases. Strong debugging methodology.' },
    leadership_potential: { score: 8, feedback: 'Has mentoring experience and shows natural leadership tendencies. Ready for tech lead responsibilities within 6-12 months.' },
  },
  overall_recommendation: 'Strong Hire',
  confidence_score: 92,
  key_highlights: ['Exceptional technical depth in frontend technologies', 'Strong problem-solving methodology', 'Natural leadership and mentoring abilities', 'Clear communication style'],
  areas_of_concern: ['Backend infrastructure experience is developing', 'No experience with our specific deployment pipeline'],
  summary: 'Sarah Chen is a strong hire recommendation. Her technical expertise, communication skills, and leadership potential make her an excellent addition to the engineering team. Minor gaps in backend infrastructure can be addressed through onboarding.',
}

const SAMPLE_COMPENSATION: CompensationResponse = {
  candidate_name: 'Sarah Chen',
  role_title: 'Senior Full Stack Engineer',
  recommended_offer: { base_salary: 195000, signing_bonus: 25000, annual_bonus_percentage: 15, equity_value: 80000, total_compensation: 329250, market_percentile: 75 },
  market_analysis: 'Based on market data for Senior Full Stack Engineers in San Francisco, the recommended offer sits at the 75th percentile. This is competitive given Sarah\'s 7 years of experience and Meta background. The total compensation package is 12% above median for similar roles in the Bay Area.',
  negotiation_talking_points: ['Emphasize the equity growth potential and vesting schedule', 'Highlight the signing bonus as immediate value', 'Mention career growth trajectory and promotion timeline', 'Discuss flexible work arrangement as additional value'],
  counter_offer_strategies: ['If base salary counter, consider increasing equity by 10-15%', 'If total comp counter, explore additional PTO or professional development budget', 'Maximum base flexibility: up to $210,000 within budget constraints'],
  benefits_included: ['Health/Dental/Vision insurance', '401(k) with 4% match', '4 weeks PTO', 'Remote work flexibility', 'Annual learning stipend ($5,000)', 'Home office setup allowance ($2,000)'],
  budget_utilization: '87% of approved budget range utilized. Leaves room for negotiation on equity or signing bonus.',
}

const SAMPLE_PIPELINE: PipelineResponse = {
  pipeline_summary: { total_candidates: 47, sourced: 23, matched: 12, evaluated: 8, interviewed: 3, offered: 1 },
  stage_details: [
    { stage: 'Sourced', count: 23, conversion_rate: '52%', avg_time_in_stage: '3 days', status: 'healthy' },
    { stage: 'Matched', count: 12, conversion_rate: '67%', avg_time_in_stage: '2 days', status: 'healthy' },
    { stage: 'Evaluated', count: 8, conversion_rate: '38%', avg_time_in_stage: '5 days', status: 'attention' },
    { stage: 'Interviewed', count: 3, conversion_rate: '33%', avg_time_in_stage: '7 days', status: 'warning' },
    { stage: 'Offered', count: 1, conversion_rate: '100%', avg_time_in_stage: '4 days', status: 'healthy' },
  ],
  bottlenecks: ['Interview scheduling taking 7 days average - consider adding more interviewer slots', 'Evaluation stage has low conversion rate (38%) - review screening criteria'],
  recommendations: ['Increase interviewer pool to reduce scheduling bottleneck', 'Review evaluation criteria to ensure alignment with actual role requirements', 'Consider batch processing evaluations weekly to improve throughput'],
  urgent_items: ['3 candidates awaiting interview scheduling for over 5 days', '2 evaluation reports overdue by 3 days'],
  overall_health: 'Moderate - Pipeline is functional but interview scheduling is creating delays. Address the interviewer availability bottleneck to improve overall flow.',
}

// ─── HELPERS ───────────────────────────────────────────────────────
function parseAgentResult(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) } catch { return {} }
  }
  if (typeof raw === 'object') return raw as Record<string, unknown>
  return {}
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function formatCurrency(val: number | undefined): string {
  if (val === undefined || val === null) return '$0'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
}

function scoreColor(score: number): string {
  if (score >= 90) return 'text-green-600'
  if (score >= 75) return 'text-blue-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

function scoreBgColor(score: number): string {
  if (score >= 90) return 'bg-green-100 text-green-800'
  if (score >= 75) return 'bg-blue-100 text-blue-800'
  if (score >= 60) return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}

function stageStatusColor(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'healthy') return 'bg-green-100 text-green-700'
  if (s === 'attention') return 'bg-yellow-100 text-yellow-700'
  if (s === 'warning') return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-700'
}

function ScoreBar({ label, score, max = 100 }: { label: string; score: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (score / max) * 100))
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`text-xs font-semibold ${scoreColor(score)}`}>{score}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, backgroundColor: 'hsl(222,47%,11%)' }} />
      </div>
    </div>
  )
}

function ScoreBar10({ label, score }: { label: string; score: number }) {
  const pct = Math.min(100, Math.max(0, (score / 10) * 100))
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`text-xs font-semibold ${scoreColor(score * 10)}`}>{score}/10</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, backgroundColor: 'hsl(222,47%,11%)' }} />
      </div>
    </div>
  )
}

function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white/75 backdrop-blur-md border border-white/20 shadow-md ${className}`} style={{ borderRadius: '0.875rem' }}>
      {children}
    </div>
  )
}

function LoadingSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse p-6">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="flex space-x-3">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </div>
      ))}
    </div>
  )
}

function AgentChip({ name, agentId, activeAgentId }: { name: string; agentId: string; activeAgentId: string | null }) {
  const isActive = activeAgentId === agentId
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${isActive ? 'bg-gray-900 text-white animate-pulse' : 'bg-gray-100 text-gray-500'}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-400' : 'bg-gray-400'}`} />
      {name}
    </div>
  )
}

function StatusMessage({ type, message }: { type: 'success' | 'error' | 'info'; message: string }) {
  const colors: Record<string, string> = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  }
  return (
    <div className={`flex items-center gap-2 px-4 py-3 border text-sm ${colors[type]}`} style={{ borderRadius: '0.875rem' }}>
      {type === 'success' && <FiCheck className="w-4 h-4" />}
      {type === 'error' && <FiAlertCircle className="w-4 h-4" />}
      {type === 'info' && <HiOutlineSparkles className="w-4 h-4" />}
      <span>{message}</span>
    </div>
  )
}

// ─── ERROR BOUNDARY ───────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── TABS CONFIG ──────────────────────────────────────────────────
const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-4 h-4" /> },
  { id: 'sourcing', label: 'Sourcing', icon: <FiSearch className="w-4 h-4" /> },
  { id: 'matching', label: 'Matching', icon: <FiUsers className="w-4 h-4" /> },
  { id: 'evaluation', label: 'Evaluation', icon: <FiClipboard className="w-4 h-4" /> },
  { id: 'scheduling', label: 'Scheduling', icon: <FiCalendar className="w-4 h-4" /> },
  { id: 'analysis', label: 'Analysis', icon: <FiBarChart2 className="w-4 h-4" /> },
  { id: 'offer', label: 'Offer', icon: <FiDollarSign className="w-4 h-4" /> },
]

const AGENTS_INFO = [
  { id: AGENT_SOURCING, name: 'Sourcing' },
  { id: AGENT_MATCHING, name: 'Matching' },
  { id: AGENT_EVALUATION, name: 'Evaluation' },
  { id: AGENT_SCHEDULER, name: 'Scheduler' },
  { id: AGENT_ANALYSIS, name: 'Analysis' },
  { id: AGENT_COMPENSATION, name: 'Compensation' },
  { id: AGENT_PIPELINE, name: 'Pipeline' },
]

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════
export default function Page() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [sampleData, setSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Dashboard / Pipeline
  const [pipelineData, setPipelineData] = useState<PipelineResponse | null>(null)
  const [pipelineLoading, setPipelineLoading] = useState(false)
  const [pipelineError, setPipelineError] = useState('')
  const [pipelineExpanded, setPipelineExpanded] = useState(false)

  // Sourcing
  const [sourcingForm, setSourcingForm] = useState({ jobDescription: '', roleTitle: '', location: '' })
  const [sourcingPlatforms, setSourcingPlatforms] = useState<string[]>(['LinkedIn', 'GitHub'])
  const [sourcingData, setSourcingData] = useState<SourcingResponse | null>(null)
  const [sourcingLoading, setSourcingLoading] = useState(false)
  const [sourcingError, setSourcingError] = useState('')

  // Matching
  const [matchingForm, setMatchingForm] = useState({ roleDescription: '', candidateList: '' })
  const [matchingData, setMatchingData] = useState<MatchingResponse | null>(null)
  const [matchingLoading, setMatchingLoading] = useState(false)
  const [matchingError, setMatchingError] = useState('')
  const [expandedRanking, setExpandedRanking] = useState<number | null>(null)

  // Evaluation
  const [evalForm, setEvalForm] = useState({ candidateName: '', roleContext: '' })
  const [evalData, setEvalData] = useState<EvaluationResponse | null>(null)
  const [evalLoading, setEvalLoading] = useState(false)
  const [evalError, setEvalError] = useState('')

  // Scheduling
  const [schedForm, setSchedForm] = useState({ candidateName: '', candidateEmail: '', interviewerEmails: '', dateFrom: '', dateTo: '', duration: '60' })
  const [schedData, setSchedData] = useState<SchedulerResponse | null>(null)
  const [schedLoading, setSchedLoading] = useState(false)
  const [schedError, setSchedError] = useState('')

  // Analysis
  const [analysisForm, setAnalysisForm] = useState({ candidateName: '', interviewNotes: '' })
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')

  // Offer
  const [offerForm, setOfferForm] = useState({ candidateName: '', roleTitle: '', salaryExpectation: '', budgetMin: '', budgetMax: '' })
  const [offerBenefits, setOfferBenefits] = useState<string[]>(['Health Insurance', '401k Match'])
  const [offerData, setOfferData] = useState<CompensationResponse | null>(null)
  const [offerLoading, setOfferLoading] = useState(false)
  const [offerError, setOfferError] = useState('')

  // Sample data toggle
  useEffect(() => {
    if (sampleData) {
      setPipelineData(SAMPLE_PIPELINE)
      setSourcingData(SAMPLE_SOURCING)
      setMatchingData(SAMPLE_MATCHING)
      setEvalData(SAMPLE_EVALUATION)
      setSchedData(SAMPLE_SCHEDULER)
      setAnalysisData(SAMPLE_ANALYSIS)
      setOfferData(SAMPLE_COMPENSATION)
      setSourcingForm({ jobDescription: 'Looking for a Senior Full Stack Engineer with strong React/TypeScript skills. Must have 5+ years experience with modern web technologies, CI/CD, and cloud platforms.', roleTitle: 'Senior Full Stack Engineer', location: 'San Francisco, CA' })
      setMatchingForm({ roleDescription: 'Senior Full Stack Engineer - React, TypeScript, Node.js, AWS. 5+ years experience required.', candidateList: 'Sarah Chen - Meta\nMarcus Williams - Stripe\nPriya Patel - Google' })
      setEvalForm({ candidateName: 'Sarah Chen', roleContext: 'Senior Full Stack Engineer with React/TypeScript focus' })
      setSchedForm({ candidateName: 'Sarah Chen', candidateEmail: 'sarah.chen@email.com', interviewerEmails: 'john.smith@company.com', dateFrom: '2025-02-28', dateTo: '2025-03-07', duration: '60' })
      setAnalysisForm({ candidateName: 'Sarah Chen', interviewNotes: 'Candidate demonstrated strong technical depth in React architecture. Excellent communication skills. Showed leadership potential through mentoring examples.' })
      setOfferForm({ candidateName: 'Sarah Chen', roleTitle: 'Senior Full Stack Engineer', salaryExpectation: '200000', budgetMin: '180000', budgetMax: '220000' })
    } else {
      setPipelineData(null)
      setSourcingData(null)
      setMatchingData(null)
      setEvalData(null)
      setSchedData(null)
      setAnalysisData(null)
      setOfferData(null)
      setSourcingForm({ jobDescription: '', roleTitle: '', location: '' })
      setMatchingForm({ roleDescription: '', candidateList: '' })
      setEvalForm({ candidateName: '', roleContext: '' })
      setSchedForm({ candidateName: '', candidateEmail: '', interviewerEmails: '', dateFrom: '', dateTo: '', duration: '60' })
      setAnalysisForm({ candidateName: '', interviewNotes: '' })
      setOfferForm({ candidateName: '', roleTitle: '', salaryExpectation: '', budgetMin: '', budgetMax: '' })
    }
  }, [sampleData])

  // ── Agent Handlers ─────────────────────────────────────────────
  const handlePipeline = useCallback(async () => {
    setPipelineLoading(true)
    setPipelineError('')
    setActiveAgentId(AGENT_PIPELINE)
    try {
      const result = await callAIAgent('Provide a comprehensive summary of the current recruitment pipeline. Include all stages, conversion rates, bottlenecks, and urgent items.', AGENT_PIPELINE)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setPipelineData(data as unknown as PipelineResponse)
      } else {
        setPipelineError('Failed to fetch pipeline data. Please try again.')
      }
    } catch {
      setPipelineError('An error occurred while fetching pipeline data.')
    } finally {
      setPipelineLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  const handleSourcing = useCallback(async () => {
    if (!sourcingForm.jobDescription.trim()) return
    setSourcingLoading(true)
    setSourcingError('')
    setActiveAgentId(AGENT_SOURCING)
    try {
      const platforms = sourcingPlatforms.join(', ')
      const message = `Source candidates for the following role:\n\nRole Title: ${sourcingForm.roleTitle || 'Not specified'}\nLocation: ${sourcingForm.location || 'Any'}\nPlatforms: ${platforms || 'All'}\n\nJob Description:\n${sourcingForm.jobDescription}`
      const result = await callAIAgent(message, AGENT_SOURCING)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setSourcingData(data as unknown as SourcingResponse)
      } else {
        setSourcingError('Failed to source candidates. Please try again.')
      }
    } catch {
      setSourcingError('An error occurred during candidate sourcing.')
    } finally {
      setSourcingLoading(false)
      setActiveAgentId(null)
    }
  }, [sourcingForm, sourcingPlatforms])

  const handleMatching = useCallback(async () => {
    if (!matchingForm.roleDescription.trim()) return
    setMatchingLoading(true)
    setMatchingError('')
    setActiveAgentId(AGENT_MATCHING)
    try {
      const message = `Match and rank the following candidates against the role requirements.\n\nRole Description:\n${matchingForm.roleDescription}\n\nCandidates:\n${matchingForm.candidateList || 'Use sourced candidates from the pipeline'}`
      const result = await callAIAgent(message, AGENT_MATCHING)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setMatchingData(data as unknown as MatchingResponse)
      } else {
        setMatchingError('Failed to match candidates. Please try again.')
      }
    } catch {
      setMatchingError('An error occurred during candidate matching.')
    } finally {
      setMatchingLoading(false)
      setActiveAgentId(null)
    }
  }, [matchingForm])

  const handleEvaluation = useCallback(async () => {
    if (!evalForm.candidateName.trim()) return
    setEvalLoading(true)
    setEvalError('')
    setActiveAgentId(AGENT_EVALUATION)
    try {
      const message = `Evaluate candidate: ${evalForm.candidateName}\n\nRole Context: ${evalForm.roleContext || 'General assessment'}\n\nPlease generate screening questions, evaluate responses, and provide suitability scores with strengths and concerns analysis.`
      const result = await callAIAgent(message, AGENT_EVALUATION)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setEvalData(data as unknown as EvaluationResponse)
      } else {
        setEvalError('Failed to evaluate candidate. Please try again.')
      }
    } catch {
      setEvalError('An error occurred during candidate evaluation.')
    } finally {
      setEvalLoading(false)
      setActiveAgentId(null)
    }
  }, [evalForm])

  const handleScheduling = useCallback(async () => {
    if (!schedForm.candidateName.trim() || !schedForm.candidateEmail.trim() || !schedForm.interviewerEmails.trim()) return
    setSchedLoading(true)
    setSchedError('')
    setActiveAgentId(AGENT_SCHEDULER)
    try {
      const message = `Schedule an interview for ${schedForm.candidateName} (email: ${schedForm.candidateEmail}) with interviewer(s) ${schedForm.interviewerEmails}. Preferred dates: ${schedForm.dateFrom || 'next available'} to ${schedForm.dateTo || 'within 2 weeks'}. Duration: ${schedForm.duration} minutes. Please check Google Calendar availability, create an event, and send confirmation emails.`
      const result = await callAIAgent(message, AGENT_SCHEDULER)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setSchedData(data as unknown as SchedulerResponse)
      } else {
        setSchedError('Failed to schedule interview. Please try again.')
      }
    } catch {
      setSchedError('An error occurred while scheduling.')
    } finally {
      setSchedLoading(false)
      setActiveAgentId(null)
    }
  }, [schedForm])

  const handleAnalysis = useCallback(async () => {
    if (!analysisForm.candidateName.trim() || !analysisForm.interviewNotes.trim()) return
    setAnalysisLoading(true)
    setAnalysisError('')
    setActiveAgentId(AGENT_ANALYSIS)
    try {
      const message = `Analyze the interview for candidate: ${analysisForm.candidateName}\n\nInterview Notes/Transcript:\n${analysisForm.interviewNotes}\n\nPlease provide a structured evaluation with scores for communication, technical depth, cultural alignment, problem solving, and leadership potential.`
      const result = await callAIAgent(message, AGENT_ANALYSIS)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setAnalysisData(data as unknown as AnalysisResponse)
      } else {
        setAnalysisError('Failed to analyze interview. Please try again.')
      }
    } catch {
      setAnalysisError('An error occurred during interview analysis.')
    } finally {
      setAnalysisLoading(false)
      setActiveAgentId(null)
    }
  }, [analysisForm])

  const handleOffer = useCallback(async () => {
    if (!offerForm.candidateName.trim() || !offerForm.roleTitle.trim()) return
    setOfferLoading(true)
    setOfferError('')
    setActiveAgentId(AGENT_COMPENSATION)
    try {
      const benefitsList = offerBenefits.join(', ')
      const message = `Prepare a compensation offer for ${offerForm.candidateName} for the role of ${offerForm.roleTitle}. Candidate expects ${offerForm.salaryExpectation ? '$' + offerForm.salaryExpectation : 'market rate'}. Budget range: ${offerForm.budgetMin ? '$' + offerForm.budgetMin : 'flexible'}-${offerForm.budgetMax ? '$' + offerForm.budgetMax : 'flexible'}. Benefits to consider: ${benefitsList}. Please analyze market benchmarks and provide offer recommendations.`
      const result = await callAIAgent(message, AGENT_COMPENSATION)
      if (result?.success) {
        const data = parseAgentResult(result?.response?.result)
        setOfferData(data as unknown as CompensationResponse)
      } else {
        setOfferError('Failed to prepare offer. Please try again.')
      }
    } catch {
      setOfferError('An error occurred during offer preparation.')
    } finally {
      setOfferLoading(false)
      setActiveAgentId(null)
    }
  }, [offerForm, offerBenefits])

  const allPlatforms = ['LinkedIn', 'Indeed', 'GitHub', 'Glassdoor', 'AngelList', 'Internal']
  const togglePlatform = (p: string) => {
    setSourcingPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])
  }

  const allBenefits = ['Health Insurance', '401k Match', 'Equity/Stock Options', 'Signing Bonus', 'Remote Work', 'Relocation Assistance', 'Professional Development', 'Unlimited PTO']
  const toggleBenefit = (b: string) => {
    setOfferBenefits(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b])
  }

  const ps = pipelineData?.pipeline_summary
  const dashMetrics = [
    { label: 'Total Candidates', value: ps?.total_candidates ?? 0, icon: <FiUsers className="w-5 h-5" />, color: '#e07850' },
    { label: 'In Screening', value: ps?.evaluated ?? 0, icon: <FiClipboard className="w-5 h-5" />, color: '#2a9d8f' },
    { label: 'Interviews Scheduled', value: ps?.interviewed ?? 0, icon: <FiCalendar className="w-5 h-5" />, color: '#264653' },
    { label: 'Offers Pending', value: ps?.offered ?? 0, icon: <FiDollarSign className="w-5 h-5" />, color: '#e0b050' },
  ]

  const pipelineStages = [
    { key: 'sourced', label: 'Sourced', count: ps?.sourced ?? 0 },
    { key: 'matched', label: 'Matched', count: ps?.matched ?? 0 },
    { key: 'evaluated', label: 'Evaluated', count: ps?.evaluated ?? 0 },
    { key: 'interviewed', label: 'Interviewed', count: ps?.interviewed ?? 0 },
    { key: 'offered', label: 'Offered', count: ps?.offered ?? 0 },
  ]

  return (
    <ErrorBoundary>
      <div style={{ ...THEME_VARS as React.CSSProperties, background: 'linear-gradient(135deg, hsl(210,20%,97%) 0%, hsl(220,25%,95%) 35%, hsl(200,20%,96%) 70%, hsl(230,15%,97%) 100%)', letterSpacing: '-0.01em', lineHeight: '1.55' }} className="min-h-screen text-foreground font-sans">

        {/* ── HEADER ──────────────────────────────────────────────── */}
        <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(16px)', borderColor: 'hsl(214,32%,91%)' }}>
          <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'hsl(222,47%,11%)' }}>
                <FiBriefcase className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-base font-semibold tracking-tight" style={{ color: 'hsl(222,47%,11%)' }}>Talent Acquisition Command Center</h1>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all" style={activeTab === tab.id ? { backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)' } : { color: 'hsl(215,16%,47%)' }}>
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-medium" style={{ color: 'hsl(215,16%,47%)' }}>Sample Data</span>
                <div className="relative w-9 h-5 rounded-full transition-colors cursor-pointer" style={{ backgroundColor: sampleData ? 'hsl(222,47%,11%)' : 'hsl(210,40%,94%)' }} onClick={() => setSampleData(!sampleData)}>
                  <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform" style={{ transform: sampleData ? 'translateX(16px)' : 'translateX(2px)' }} />
                </div>
              </label>
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'hsl(210,40%,92%)' }}>
                <FiUser className="w-4 h-4" style={{ color: 'hsl(215,16%,47%)' }} />
              </div>
            </div>
          </div>

          {/* Mobile tabs */}
          <div className="md:hidden flex overflow-x-auto px-4 pb-2 gap-1">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all" style={activeTab === tab.id ? { backgroundColor: 'hsl(222,47%,11%)', color: 'white' } : { backgroundColor: 'hsl(210,40%,94%)', color: 'hsl(215,16%,47%)' }}>
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {/* ── MAIN ────────────────────────────────────────────────── */}
        <main className="max-w-[1440px] mx-auto px-6 py-8">

          {/* ═══════ DASHBOARD ═══════ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Recruitment Pipeline</h2>
                  <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>Overview of your talent acquisition funnel</p>
                </div>
                <button onClick={handlePipeline} disabled={pipelineLoading} className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                  {pipelineLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiRefreshCw className="w-4 h-4" />}
                  Refresh Pipeline
                </button>
              </div>

              {pipelineError && <StatusMessage type="error" message={pipelineError} />}
              {pipelineLoading && <LoadingSkeleton lines={6} />}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {dashMetrics.map((m, i) => (
                  <GlassCard key={i} className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium" style={{ color: 'hsl(215,16%,47%)' }}>{m.label}</p>
                        <p className="text-3xl font-semibold mt-1 font-mono" style={{ color: m.color }}>{pipelineData ? m.value : '--'}</p>
                      </div>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: m.color + '18', color: m.color }}>
                        {m.icon}
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>

              {pipelineData && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {pipelineStages.map((stage, idx) => {
                      const detail = Array.isArray(pipelineData?.stage_details) ? pipelineData.stage_details.find(d => (d?.stage ?? '').toLowerCase().includes(stage.key)) : undefined
                      return (
                        <GlassCard key={idx} className="p-4 text-center relative">
                          <p className="text-xs font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>{stage.label}</p>
                          <p className="text-2xl font-semibold font-mono">{stage.count}</p>
                          {detail && (
                            <div className="mt-2 space-y-1">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${stageStatusColor(detail?.status ?? '')}`}>{detail?.status ?? 'N/A'}</span>
                              <p className="text-[10px]" style={{ color: 'hsl(215,16%,47%)' }}>Conv: {detail?.conversion_rate ?? 'N/A'}</p>
                              <p className="text-[10px]" style={{ color: 'hsl(215,16%,47%)' }}>Avg: {detail?.avg_time_in_stage ?? 'N/A'}</p>
                            </div>
                          )}
                        </GlassCard>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {Array.isArray(pipelineData?.urgent_items) && pipelineData.urgent_items.length > 0 && (
                      <GlassCard className="p-5">
                        <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiAlertCircle className="w-4 h-4 text-red-500" /> Urgent Items</h3>
                        <ul className="space-y-2">
                          {pipelineData.urgent_items.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">
                              <FiAlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </GlassCard>
                    )}

                    {Array.isArray(pipelineData?.bottlenecks) && pipelineData.bottlenecks.length > 0 && (
                      <GlassCard className="p-5">
                        <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiTrendingUp className="w-4 h-4 text-yellow-600" /> Bottlenecks</h3>
                        <ul className="space-y-2">
                          {pipelineData.bottlenecks.map((item, i) => (
                            <li key={i} className="text-sm text-yellow-800 bg-yellow-50 rounded-lg px-3 py-2">{item}</li>
                          ))}
                        </ul>
                      </GlassCard>
                    )}
                  </div>

                  {Array.isArray(pipelineData?.recommendations) && pipelineData.recommendations.length > 0 && (
                    <GlassCard className="p-5">
                      <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><HiOutlineSparkles className="w-4 h-4 text-blue-500" /> AI Recommendations</h3>
                      <ul className="space-y-2">
                        {pipelineData.recommendations.map((rec, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm"><FiArrowRight className="w-3.5 h-3.5 mt-0.5 text-blue-500 flex-shrink-0" />{rec}</li>
                        ))}
                      </ul>
                    </GlassCard>
                  )}

                  {pipelineData?.overall_health && (
                    <GlassCard className="p-5">
                      <button onClick={() => setPipelineExpanded(!pipelineExpanded)} className="w-full flex items-center justify-between text-left">
                        <h3 className="text-sm font-semibold flex items-center gap-2"><HiOutlineSparkles className="w-4 h-4" /> Pipeline Health Summary</h3>
                        {pipelineExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                      </button>
                      {pipelineExpanded && (
                        <div className="mt-3 text-sm" style={{ color: 'hsl(215,16%,47%)' }}>{renderMarkdown(pipelineData.overall_health)}</div>
                      )}
                    </GlassCard>
                  )}
                </>
              )}

              {!pipelineData && !pipelineLoading && (
                <GlassCard className="p-12 text-center">
                  <FiBarChart2 className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                  <h3 className="text-lg font-semibold mb-2">No Pipeline Data Yet</h3>
                  <p className="text-sm mb-4" style={{ color: 'hsl(215,16%,47%)' }}>Click "Refresh Pipeline" to fetch the latest recruitment pipeline status from the AI agent.</p>
                </GlassCard>
              )}
            </div>
          )}

          {/* ═══════ SOURCING ═══════ */}
          {activeTab === 'sourcing' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Candidate Sourcing</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>AI-powered candidate discovery across multiple platforms</p>
              </div>

              {sourcingError && <StatusMessage type="error" message={sourcingError} />}

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <GlassCard className="p-5 space-y-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Role Title</label>
                      <input type="text" value={sourcingForm.roleTitle} onChange={e => setSourcingForm(prev => ({ ...prev, roleTitle: e.target.value }))} placeholder="e.g. Senior Full Stack Engineer" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Location</label>
                      <div className="flex items-center gap-2">
                        <FiMapPin className="w-4 h-4 flex-shrink-0" style={{ color: 'hsl(215,16%,47%)' }} />
                        <input type="text" value={sourcingForm.location} onChange={e => setSourcingForm(prev => ({ ...prev, location: e.target.value }))} placeholder="e.g. San Francisco, CA" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Job Description *</label>
                      <textarea value={sourcingForm.jobDescription} onChange={e => setSourcingForm(prev => ({ ...prev, jobDescription: e.target.value }))} placeholder="Paste the full job description here..." rows={8} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 resize-none" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Search Platforms</label>
                      <div className="flex flex-wrap gap-2">
                        {allPlatforms.map(p => (
                          <button key={p} onClick={() => togglePlatform(p)} className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors" style={sourcingPlatforms.includes(p) ? { backgroundColor: 'hsl(222,47%,11%)', color: 'white' } : { backgroundColor: 'hsl(210,40%,94%)', color: 'hsl(215,16%,47%)' }}>
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button onClick={handleSourcing} disabled={sourcingLoading || !sourcingForm.jobDescription.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                      {sourcingLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSearch className="w-4 h-4" />}
                      Source Candidates
                    </button>
                  </GlassCard>
                </div>

                <div className="lg:col-span-3 space-y-4">
                  {sourcingLoading && <LoadingSkeleton lines={8} />}

                  {sourcingData && !sourcingLoading && (
                    <>
                      <GlassCard className="p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Found {sourcingData?.total_found ?? 0} candidates</span>
                        </div>
                        {sourcingData?.search_summary && (
                          <p className="text-xs mt-2" style={{ color: 'hsl(215,16%,47%)' }}>{sourcingData.search_summary}</p>
                        )}
                      </GlassCard>

                      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {Array.isArray(sourcingData?.candidates) && sourcingData.candidates.map((c, i) => (
                          <GlassCard key={i} className="p-5">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h4 className="text-sm font-semibold">{c?.name ?? 'Unknown'}</h4>
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${scoreBgColor(c?.relevance_score ?? 0)}`}>{c?.relevance_score ?? 0}% match</span>
                                </div>
                                <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>{c?.current_title ?? ''} at {c?.current_company ?? ''}</p>
                                <div className="flex items-center gap-1 mt-1 text-xs" style={{ color: 'hsl(215,16%,47%)' }}>
                                  <FiMapPin className="w-3 h-3" /> {c?.location ?? 'N/A'}
                                  <span className="mx-1">|</span>
                                  <FiClock className="w-3 h-3" /> {c?.years_experience ?? 0} years
                                </div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {Array.isArray(c?.skills) && c.skills.map((s, j) => (
                                    <span key={j} className="px-2 py-0.5 rounded-md text-[10px] font-medium" style={{ backgroundColor: 'hsl(210,40%,92%)' }}>{s}</span>
                                  ))}
                                </div>
                                {c?.match_summary && (
                                  <p className="text-xs mt-2 leading-relaxed" style={{ color: 'hsl(215,16%,47%)' }}>{c.match_summary}</p>
                                )}
                              </div>
                              <button className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{ backgroundColor: 'hsl(210,40%,92%)' }}>
                                <FiPlus className="w-3 h-3" /> Pipeline
                              </button>
                            </div>
                          </GlassCard>
                        ))}
                      </div>
                    </>
                  )}

                  {!sourcingData && !sourcingLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiSearch className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Ready to Source</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Enter a job description and click "Source Candidates" to discover qualified talent across platforms.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ MATCHING ═══════ */}
          {activeTab === 'matching' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Candidate Matching</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>Rank and score candidates against role requirements</p>
              </div>

              {matchingError && <StatusMessage type="error" message={matchingError} />}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <GlassCard className="p-5 space-y-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Role Description *</label>
                      <textarea value={matchingForm.roleDescription} onChange={e => setMatchingForm(prev => ({ ...prev, roleDescription: e.target.value }))} placeholder="Describe the role requirements, skills, and experience needed..." rows={6} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 resize-none" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate List</label>
                      <textarea value={matchingForm.candidateList} onChange={e => setMatchingForm(prev => ({ ...prev, candidateList: e.target.value }))} placeholder="Enter candidate names (one per line)..." rows={4} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 resize-none" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <button onClick={handleMatching} disabled={matchingLoading || !matchingForm.roleDescription.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                      {matchingLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiUsers className="w-4 h-4" />}
                      Match Candidates
                    </button>
                  </GlassCard>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {matchingLoading && <LoadingSkeleton lines={8} />}

                  {matchingData && !matchingLoading && (
                    <>
                      {matchingData?.role_analyzed && (
                        <GlassCard className="p-4">
                          <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>Role Analyzed: <span className="font-medium" style={{ color: 'hsl(222,47%,11%)' }}>{matchingData.role_analyzed}</span></p>
                          {matchingData?.matching_summary && (
                            <p className="text-xs mt-1" style={{ color: 'hsl(215,16%,47%)' }}>{matchingData.matching_summary}</p>
                          )}
                        </GlassCard>
                      )}

                      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {Array.isArray(matchingData?.rankings) && matchingData.rankings.map((r, i) => (
                          <GlassCard key={i} className="p-5">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold text-white" style={{ backgroundColor: 'hsl(222,47%,11%)' }}>#{r?.rank ?? i + 1}</div>
                                <h4 className="text-sm font-semibold">{r?.candidate_name ?? 'Unknown'}</h4>
                              </div>
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${scoreBgColor(r?.overall_score ?? 0)}`}>{r?.overall_score ?? 0}%</span>
                            </div>
                            <div className="grid grid-cols-3 gap-3 mb-3">
                              <ScoreBar label="Skills Match" score={r?.skills_match ?? 0} />
                              <ScoreBar label="Experience Fit" score={r?.experience_fit ?? 0} />
                              <ScoreBar label="Cultural Alignment" score={r?.cultural_alignment ?? 0} />
                            </div>
                            <div className="flex flex-wrap gap-1 mb-2">
                              {Array.isArray(r?.top_strengths) && r.top_strengths.map((s, j) => (
                                <span key={j} className="px-2 py-0.5 bg-green-50 text-green-700 rounded-md text-[10px] font-medium">{s}</span>
                              ))}
                              {Array.isArray(r?.potential_gaps) && r.potential_gaps.map((g, j) => (
                                <span key={`g-${j}`} className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-md text-[10px] font-medium">{g}</span>
                              ))}
                            </div>
                            <button onClick={() => setExpandedRanking(expandedRanking === i ? null : i)} className="flex items-center gap-1 text-xs transition-colors" style={{ color: 'hsl(215,16%,47%)' }}>
                              {expandedRanking === i ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />}
                              {expandedRanking === i ? 'Hide' : 'Show'} Justification
                            </button>
                            {expandedRanking === i && r?.justification && (
                              <div className="mt-2 p-3 rounded-lg text-xs" style={{ backgroundColor: 'hsl(210,40%,96%)', color: 'hsl(215,16%,47%)' }}>{r.justification}</div>
                            )}
                          </GlassCard>
                        ))}
                      </div>
                    </>
                  )}

                  {!matchingData && !matchingLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiUsers className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Ready to Match</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Enter role requirements and candidate names to get AI-powered matching scores and rankings.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ EVALUATION ═══════ */}
          {activeTab === 'evaluation' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Candidate Evaluation</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>AI-generated screening assessments with scoring</p>
              </div>

              {evalError && <StatusMessage type="error" message={evalError} />}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <GlassCard className="p-5 space-y-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate Name *</label>
                      <input type="text" value={evalForm.candidateName} onChange={e => setEvalForm(prev => ({ ...prev, candidateName: e.target.value }))} placeholder="e.g. Sarah Chen" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Role Context</label>
                      <textarea value={evalForm.roleContext} onChange={e => setEvalForm(prev => ({ ...prev, roleContext: e.target.value }))} placeholder="Describe the role and what aspects to evaluate..." rows={5} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 resize-none" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <button onClick={handleEvaluation} disabled={evalLoading || !evalForm.candidateName.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                      {evalLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiClipboard className="w-4 h-4" />}
                      Start Screening
                    </button>
                  </GlassCard>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {evalLoading && <LoadingSkeleton lines={10} />}

                  {evalData && !evalLoading && (
                    <>
                      <GlassCard className="p-5">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <h3 className="text-lg font-semibold">{evalData?.candidate_name ?? 'Candidate'}</h3>
                            <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>Confidence: {evalData?.confidence_level ?? 'N/A'}</p>
                          </div>
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${(evalData?.recommendation ?? '').toLowerCase().includes('hire') && !(evalData?.recommendation ?? '').toLowerCase().includes('no') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {evalData?.recommendation ?? 'Pending'}
                          </span>
                        </div>
                      </GlassCard>

                      <GlassCard className="p-5">
                        <h3 className="text-sm font-semibold mb-4">Evaluation Scores</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <ScoreBar label="Technical" score={evalData?.scores?.technical_score ?? 0} />
                          <ScoreBar label="Communication" score={evalData?.scores?.communication_score ?? 0} />
                          <ScoreBar label="Problem Solving" score={evalData?.scores?.problem_solving_score ?? 0} />
                          <ScoreBar label="Experience Relevance" score={evalData?.scores?.experience_relevance_score ?? 0} />
                        </div>
                        <div className="mt-4 pt-4" style={{ borderTop: '1px solid hsl(214,32%,91%)' }}>
                          <ScoreBar label="Overall Suitability" score={evalData?.scores?.overall_suitability ?? 0} />
                        </div>
                      </GlassCard>

                      {Array.isArray(evalData?.screening_questions) && evalData.screening_questions.length > 0 && (
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold mb-4">Screening Questions</h3>
                          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                            {evalData.screening_questions.map((q, i) => (
                              <div key={i} className="p-3 rounded-lg" style={{ backgroundColor: 'hsl(210,40%,96%)' }}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: 'hsl(210,40%,92%)' }}>{q?.category ?? 'General'}</span>
                                  <span className={`text-xs font-semibold ${scoreColor((q?.score ?? 0) * 10)}`}>{q?.score ?? 0}/10</span>
                                </div>
                                <p className="text-sm font-medium mt-1">Q{q?.question_number ?? i + 1}: {q?.question ?? ''}</p>
                                {q?.evaluation && <p className="text-xs mt-1" style={{ color: 'hsl(215,16%,47%)' }}>{q.evaluation}</p>}
                              </div>
                            ))}
                          </div>
                        </GlassCard>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiStar className="w-4 h-4 text-green-600" /> Strengths</h3>
                          <ul className="space-y-2">
                            {Array.isArray(evalData?.strengths) && evalData.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs"><FiCheck className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />{s}</li>
                            ))}
                          </ul>
                        </GlassCard>
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiAlertCircle className="w-4 h-4 text-amber-600" /> Concerns</h3>
                          <ul className="space-y-2">
                            {Array.isArray(evalData?.concerns) && evalData.concerns.map((c, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs"><FiX className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />{c}</li>
                            ))}
                          </ul>
                        </GlassCard>
                      </div>
                    </>
                  )}

                  {!evalData && !evalLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiClipboard className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Ready to Evaluate</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Enter a candidate name and role context to generate AI screening questions and scoring.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ SCHEDULING ═══════ */}
          {activeTab === 'scheduling' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Interview Scheduling</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>Automated calendar coordination and email confirmations</p>
              </div>

              {schedError && <StatusMessage type="error" message={schedError} />}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate Name *</label>
                      <input type="text" value={schedForm.candidateName} onChange={e => setSchedForm(prev => ({ ...prev, candidateName: e.target.value }))} placeholder="e.g. Sarah Chen" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate Email *</label>
                      <div className="flex items-center gap-2">
                        <FiMail className="w-4 h-4 flex-shrink-0" style={{ color: 'hsl(215,16%,47%)' }} />
                        <input type="email" value={schedForm.candidateEmail} onChange={e => setSchedForm(prev => ({ ...prev, candidateEmail: e.target.value }))} placeholder="candidate@email.com" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Interviewer Email(s) * <span style={{ color: 'hsl(215,16%,47%)' }}>(comma-separated)</span></label>
                    <input type="text" value={schedForm.interviewerEmails} onChange={e => setSchedForm(prev => ({ ...prev, interviewerEmails: e.target.value }))} placeholder="interviewer1@company.com, interviewer2@company.com" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>From Date</label>
                      <input type="date" value={schedForm.dateFrom} onChange={e => setSchedForm(prev => ({ ...prev, dateFrom: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>To Date</label>
                      <input type="date" value={schedForm.dateTo} onChange={e => setSchedForm(prev => ({ ...prev, dateTo: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Duration</label>
                      <select value={schedForm.duration} onChange={e => setSchedForm(prev => ({ ...prev, duration: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }}>
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">60 minutes</option>
                        <option value="90">90 minutes</option>
                      </select>
                    </div>
                  </div>
                  <button onClick={handleScheduling} disabled={schedLoading || !schedForm.candidateName.trim() || !schedForm.candidateEmail.trim() || !schedForm.interviewerEmails.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                    {schedLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiCalendar className="w-4 h-4" />}
                    Schedule Interviews
                  </button>
                </GlassCard>

                <div className="space-y-4">
                  {schedLoading && <LoadingSkeleton lines={6} />}

                  {schedData && !schedLoading && (
                    <>
                      <GlassCard className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${(schedData?.scheduling_status ?? '').toLowerCase().includes('success') ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                            {schedData?.scheduling_status ?? 'Pending'}
                          </span>
                        </div>
                        {schedData?.notes && <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>{schedData.notes}</p>}
                      </GlassCard>

                      {Array.isArray(schedData?.scheduled_interviews) && schedData.scheduled_interviews.map((interview, i) => (
                        <GlassCard key={i} className="p-5">
                          <div className="flex items-center gap-2 mb-3">
                            <FiCalendar className="w-4 h-4" style={{ color: 'hsl(222,47%,11%)' }} />
                            <h4 className="text-sm font-semibold">{interview?.candidate_name ?? 'Unknown'}</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="flex items-center gap-2"><FiClock className="w-3 h-3" style={{ color: 'hsl(215,16%,47%)' }} /><span>{interview?.scheduled_time ?? 'TBD'}</span></div>
                            <div className="flex items-center gap-2"><FiClock className="w-3 h-3" style={{ color: 'hsl(215,16%,47%)' }} /><span>{interview?.duration ?? 'N/A'}</span></div>
                            <div className="flex items-center gap-2"><FiMail className="w-3 h-3" style={{ color: 'hsl(215,16%,47%)' }} /><span className="truncate">{interview?.interviewer_email ?? 'N/A'}</span></div>
                            <div className="flex items-center gap-2">
                              {interview?.confirmation_sent ? (
                                <span className="flex items-center gap-1 text-green-600"><FiCheck className="w-3 h-3" /> Confirmed</span>
                              ) : (
                                <span className="text-amber-600">Pending</span>
                              )}
                            </div>
                          </div>
                          {interview?.meeting_link && (
                            <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-3 text-xs text-blue-600 hover:underline">
                              <FiArrowRight className="w-3 h-3" /> Join Meeting
                            </a>
                          )}
                        </GlassCard>
                      ))}

                      {Array.isArray(schedData?.email_confirmations) && schedData.email_confirmations.length > 0 && (
                        <GlassCard className="p-5">
                          <h4 className="text-sm font-semibold mb-3">Email Confirmations</h4>
                          <div className="space-y-2">
                            {schedData.email_confirmations.map((ec, i) => (
                              <div key={i} className="flex items-center justify-between text-xs">
                                <span className="flex items-center gap-2"><FiMail className="w-3 h-3" />{ec?.recipient ?? 'N/A'}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${(ec?.status ?? '').toLowerCase() === 'sent' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{ec?.status ?? 'Unknown'}</span>
                              </div>
                            ))}
                          </div>
                        </GlassCard>
                      )}
                    </>
                  )}

                  {!schedData && !schedLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiCalendar className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Schedule an Interview</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Fill in candidate and interviewer details. The AI agent will check Google Calendar availability, create the event, and send confirmation emails.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ ANALYSIS ═══════ */}
          {activeTab === 'analysis' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Interview Analysis</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>Structured evaluation reports with scoring and recommendations</p>
              </div>

              {analysisError && <StatusMessage type="error" message={analysisError} />}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <GlassCard className="p-5 space-y-4">
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate Name *</label>
                      <input type="text" value={analysisForm.candidateName} onChange={e => setAnalysisForm(prev => ({ ...prev, candidateName: e.target.value }))} placeholder="e.g. Sarah Chen" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Interview Notes / Transcript *</label>
                      <textarea value={analysisForm.interviewNotes} onChange={e => setAnalysisForm(prev => ({ ...prev, interviewNotes: e.target.value }))} placeholder="Paste interview notes, transcript, or key observations..." rows={10} className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 resize-none" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <button onClick={handleAnalysis} disabled={analysisLoading || !analysisForm.candidateName.trim() || !analysisForm.interviewNotes.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                      {analysisLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiBarChart2 className="w-4 h-4" />}
                      Analyze Interview
                    </button>
                  </GlassCard>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {analysisLoading && <LoadingSkeleton lines={10} />}

                  {analysisData && !analysisLoading && (
                    <>
                      <GlassCard className="p-5">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <h3 className="text-lg font-semibold">{analysisData?.candidate_name ?? 'Candidate'}</h3>
                            <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>Confidence Score: <span className={`font-semibold ${scoreColor(analysisData?.confidence_score ?? 0)}`}>{analysisData?.confidence_score ?? 0}%</span></p>
                          </div>
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${(analysisData?.overall_recommendation ?? '').toLowerCase().includes('strong hire') ? 'bg-green-100 text-green-800' : (analysisData?.overall_recommendation ?? '').toLowerCase().includes('hire') && !(analysisData?.overall_recommendation ?? '').toLowerCase().includes('no') ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                            {analysisData?.overall_recommendation ?? 'Pending'}
                          </span>
                        </div>
                      </GlassCard>

                      <GlassCard className="p-5">
                        <h3 className="text-sm font-semibold mb-4">Evaluation Dimensions</h3>
                        <div className="space-y-5">
                          {([
                            { key: 'communication_skills', label: 'Communication Skills' },
                            { key: 'technical_depth', label: 'Technical Depth' },
                            { key: 'cultural_alignment', label: 'Cultural Alignment' },
                            { key: 'problem_solving', label: 'Problem Solving' },
                            { key: 'leadership_potential', label: 'Leadership Potential' },
                          ] as const).map(dim => {
                            const evalObj = analysisData?.evaluation
                            const evalDim = evalObj ? (evalObj as Record<string, EvalDimension | undefined>)[dim.key] : undefined
                            return (
                              <div key={dim.key}>
                                <ScoreBar10 label={dim.label} score={evalDim?.score ?? 0} />
                                {evalDim?.feedback && (
                                  <p className="text-xs mt-1 ml-0.5" style={{ color: 'hsl(215,16%,47%)' }}>{evalDim.feedback}</p>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </GlassCard>

                      {analysisData?.summary && (
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><HiOutlineSparkles className="w-4 h-4" /> AI Summary</h3>
                          <div className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>{renderMarkdown(analysisData.summary)}</div>
                        </GlassCard>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiStar className="w-4 h-4 text-green-600" /> Key Highlights</h3>
                          <ul className="space-y-2">
                            {Array.isArray(analysisData?.key_highlights) && analysisData.key_highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs"><FiCheck className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />{h}</li>
                            ))}
                          </ul>
                        </GlassCard>
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiAlertCircle className="w-4 h-4 text-amber-600" /> Areas of Concern</h3>
                          <ul className="space-y-2">
                            {Array.isArray(analysisData?.areas_of_concern) && analysisData.areas_of_concern.map((c, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs"><FiX className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />{c}</li>
                            ))}
                          </ul>
                        </GlassCard>
                      </div>
                    </>
                  )}

                  {!analysisData && !analysisLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiBarChart2 className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Enter interview notes or a transcript and the AI will generate a structured evaluation report with dimensional scoring.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ OFFER ═══════ */}
          {activeTab === 'offer' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Compensation & Offer</h2>
                <p className="text-sm mt-1" style={{ color: 'hsl(215,16%,47%)' }}>Market-benchmarked offer preparation with negotiation strategies</p>
              </div>

              {offerError && <StatusMessage type="error" message={offerError} />}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <GlassCard className="p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Candidate Name *</label>
                        <input type="text" value={offerForm.candidateName} onChange={e => setOfferForm(prev => ({ ...prev, candidateName: e.target.value }))} placeholder="e.g. Sarah Chen" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Role Title *</label>
                        <input type="text" value={offerForm.roleTitle} onChange={e => setOfferForm(prev => ({ ...prev, roleTitle: e.target.value }))} placeholder="e.g. Senior Engineer" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Salary Expectation ($)</label>
                      <input type="number" value={offerForm.salaryExpectation} onChange={e => setOfferForm(prev => ({ ...prev, salaryExpectation: e.target.value }))} placeholder="e.g. 200000" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Budget Min ($)</label>
                        <input type="number" value={offerForm.budgetMin} onChange={e => setOfferForm(prev => ({ ...prev, budgetMin: e.target.value }))} placeholder="180000" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Budget Max ($)</label>
                        <input type="number" value={offerForm.budgetMax} onChange={e => setOfferForm(prev => ({ ...prev, budgetMax: e.target.value }))} placeholder="220000" className="w-full px-3 py-2 rounded-lg bg-white text-sm focus:outline-none focus:ring-2" style={{ border: '1px solid hsl(214,32%,91%)' }} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1.5" style={{ color: 'hsl(215,16%,47%)' }}>Benefits to Include</label>
                      <div className="flex flex-wrap gap-2">
                        {allBenefits.map(b => (
                          <button key={b} onClick={() => toggleBenefit(b)} className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors" style={offerBenefits.includes(b) ? { backgroundColor: 'hsl(222,47%,11%)', color: 'white' } : { backgroundColor: 'hsl(210,40%,94%)', color: 'hsl(215,16%,47%)' }}>
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button onClick={handleOffer} disabled={offerLoading || !offerForm.candidateName.trim() || !offerForm.roleTitle.trim()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: 'hsl(222,47%,11%)', color: 'hsl(210,40%,98%)', borderRadius: '0.875rem' }}>
                      {offerLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiDollarSign className="w-4 h-4" />}
                      Prepare Offer
                    </button>
                  </GlassCard>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {offerLoading && <LoadingSkeleton lines={10} />}

                  {offerData && !offerLoading && (
                    <>
                      <GlassCard className="p-5">
                        <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                          <div>
                            <h3 className="text-lg font-semibold">{offerData?.candidate_name ?? 'Candidate'}</h3>
                            <p className="text-xs" style={{ color: 'hsl(215,16%,47%)' }}>{offerData?.role_title ?? 'Role'}</p>
                          </div>
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${scoreBgColor(offerData?.recommended_offer?.market_percentile ?? 0)}`}>
                            P{offerData?.recommended_offer?.market_percentile ?? 0} Market
                          </span>
                        </div>
                      </GlassCard>

                      <GlassCard className="p-5">
                        <h3 className="text-sm font-semibold mb-4">Recommended Compensation</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'hsl(210,40%,96%)' }}>
                            <p className="text-[10px] font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>Base Salary</p>
                            <p className="text-lg font-semibold font-mono">{formatCurrency(offerData?.recommended_offer?.base_salary)}</p>
                          </div>
                          <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'hsl(210,40%,96%)' }}>
                            <p className="text-[10px] font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>Signing Bonus</p>
                            <p className="text-lg font-semibold font-mono">{formatCurrency(offerData?.recommended_offer?.signing_bonus)}</p>
                          </div>
                          <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'hsl(210,40%,96%)' }}>
                            <p className="text-[10px] font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>Annual Bonus</p>
                            <p className="text-lg font-semibold font-mono">{offerData?.recommended_offer?.annual_bonus_percentage ?? 0}%</p>
                          </div>
                          <div className="text-center p-3 rounded-xl" style={{ backgroundColor: 'hsl(210,40%,96%)' }}>
                            <p className="text-[10px] font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>Equity Value</p>
                            <p className="text-lg font-semibold font-mono">{formatCurrency(offerData?.recommended_offer?.equity_value)}</p>
                          </div>
                          <div className="text-center p-3 rounded-xl sm:col-span-2" style={{ backgroundColor: 'hsla(222,47%,11%,0.05)' }}>
                            <p className="text-[10px] font-medium mb-1" style={{ color: 'hsl(215,16%,47%)' }}>Total Compensation</p>
                            <p className="text-xl font-semibold font-mono" style={{ color: 'hsl(222,47%,11%)' }}>{formatCurrency(offerData?.recommended_offer?.total_compensation)}</p>
                          </div>
                        </div>
                        {offerData?.budget_utilization && (
                          <p className="text-xs rounded-lg px-3 py-2" style={{ backgroundColor: 'hsl(210,40%,96%)', color: 'hsl(215,16%,47%)' }}><FiTrendingUp className="w-3 h-3 inline mr-1" />{offerData.budget_utilization}</p>
                        )}
                      </GlassCard>

                      {offerData?.market_analysis && (
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><FiBarChart2 className="w-4 h-4" /> Market Analysis</h3>
                          <div className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>{renderMarkdown(offerData.market_analysis)}</div>
                        </GlassCard>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.isArray(offerData?.negotiation_talking_points) && offerData.negotiation_talking_points.length > 0 && (
                          <GlassCard className="p-5">
                            <h3 className="text-sm font-semibold mb-3">Negotiation Talking Points</h3>
                            <ul className="space-y-2">
                              {offerData.negotiation_talking_points.map((tp, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs"><FiArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: 'hsl(222,47%,11%)' }} />{tp}</li>
                              ))}
                            </ul>
                          </GlassCard>
                        )}
                        {Array.isArray(offerData?.counter_offer_strategies) && offerData.counter_offer_strategies.length > 0 && (
                          <GlassCard className="p-5">
                            <h3 className="text-sm font-semibold mb-3">Counter-Offer Strategies</h3>
                            <ul className="space-y-2">
                              {offerData.counter_offer_strategies.map((cs, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs"><FiArrowRight className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />{cs}</li>
                              ))}
                            </ul>
                          </GlassCard>
                        )}
                      </div>

                      {Array.isArray(offerData?.benefits_included) && offerData.benefits_included.length > 0 && (
                        <GlassCard className="p-5">
                          <h3 className="text-sm font-semibold mb-3">Benefits Package</h3>
                          <div className="flex flex-wrap gap-2">
                            {offerData.benefits_included.map((b, i) => (
                              <span key={i} className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                <FiCheck className="w-3 h-3" /> {b}
                              </span>
                            ))}
                          </div>
                        </GlassCard>
                      )}
                    </>
                  )}

                  {!offerData && !offerLoading && (
                    <GlassCard className="p-12 text-center">
                      <FiDollarSign className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(215,16%,47%)' }} />
                      <h3 className="text-lg font-semibold mb-2">Prepare an Offer</h3>
                      <p className="text-sm" style={{ color: 'hsl(215,16%,47%)' }}>Enter candidate details, salary expectations, and budget constraints. The AI will analyze market data and generate a competitive offer recommendation.</p>
                    </GlassCard>
                  )}
                </div>
              </div>
            </div>
          )}

        </main>

        {/* ── AGENT STATUS FOOTER ─────────────────────────────────── */}
        <footer className="border-t" style={{ borderColor: 'hsl(214,32%,91%)', backgroundColor: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(16px)' }}>
          <div className="max-w-[1440px] mx-auto px-6 py-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[10px] font-medium" style={{ color: 'hsl(215,16%,47%)' }}>AI Agents</span>
              <div className="flex flex-wrap gap-2">
                {AGENTS_INFO.map(a => (
                  <AgentChip key={a.id} name={a.name} agentId={a.id} activeAgentId={activeAgentId} />
                ))}
              </div>
            </div>
          </div>
        </footer>

      </div>
    </ErrorBoundary>
  )
}
