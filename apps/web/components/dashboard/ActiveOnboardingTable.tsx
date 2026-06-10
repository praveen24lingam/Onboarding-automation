'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Table } from '@/components/ui/Table'
import { Badge, BadgeProps } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { ActiveOnboarding } from '@/hooks/useDashboard'
import { OnboardingStage, EmployeeStatus } from '@navgurukul/types'

interface ActiveOnboardingTableProps {
  data?: ActiveOnboarding[]
  loading?: boolean
}

type SortField = 'name' | 'dateOfJoining' | 'daysInStage'
type SortOrder = 'asc' | 'desc'

export function ActiveOnboardingTable({ data = [], loading = false }: ActiveOnboardingTableProps) {
  // Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  // Sorting states
  const [sortField, setSortField] = useState<SortField>('dateOfJoining')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  // Filtered and Sorted Data
  const processedData = useMemo(() => {
    let result = [...data]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.email.toLowerCase().includes(query),
      )
    }

    // Stage filter
    if (stageFilter !== 'ALL') {
      result = result.filter((item) => item.stage === stageFilter)
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter((item) => item.status === statusFilter)
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name)
      } else if (sortField === 'dateOfJoining') {
        comparison = new Date(a.dateOfJoining).getTime() - new Date(b.dateOfJoining).getTime()
      } else if (sortField === 'daysInStage') {
        comparison = a.daysInStage - b.daysInStage
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return result
  }, [data, searchQuery, stageFilter, statusFilter, sortField, sortOrder])

  // Paginated Data
  const totalItems = processedData.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return processedData.slice(start, start + itemsPerPage)
  }, [processedData, currentPage])

  // Badge mapping helper functions
  const getStageBadgeVariant = (stage: OnboardingStage): BadgeProps['variant'] => {
    switch (stage) {
      case OnboardingStage.PRE_BOARDING:
        return 'muted'
      case OnboardingStage.JOINING_DAY:
        return 'accent'
      case OnboardingStage.WARM_ONBOARDING:
        return 'default'
      case OnboardingStage.INDUCTION_CHALLENGE:
        return 'warning'
      case OnboardingStage.COMPLETED:
        return 'success'
      default:
        return 'muted'
    }
  }

  const getStatusBadgeVariant = (status: EmployeeStatus): BadgeProps['variant'] => {
    switch (status) {
      case EmployeeStatus.ON_TRACK:
        return 'success'
      case EmployeeStatus.AT_RISK:
        return 'warning'
      case EmployeeStatus.DELAYED:
        return 'danger'
      case EmployeeStatus.BLOCKED:
        return 'default'
      default:
        return 'muted'
    }
  }

  // Columns specification for Table component
  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: ActiveOnboarding) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border-2 border-swiss-black bg-swiss-muted text-xs font-black uppercase">
            {row.name.charAt(0)}
          </div>
          <div>
            <Link
              href={`/pnc/employees/${row.id}`}
              className="font-bold text-swiss-black hover:text-swiss-accent hover:underline leading-none block"
            >
              {row.name}
            </Link>
            <span className="text-xs text-swiss-black/50 block mt-0.5">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'dateOfJoining',
      header: 'DOJ',
      render: (row: ActiveOnboarding) => {
        const dateObj = new Date(row.dateOfJoining)
        return (
          <span className="font-semibold text-swiss-black/80">
            {dateObj.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        )
      },
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (row: ActiveOnboarding) => (
        <Badge variant={getStageBadgeVariant(row.stage)} className="text-[10px]">
          {row.stage.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ActiveOnboarding) => (
        <Badge variant={getStatusBadgeVariant(row.status)} className="text-[10px]">
          {row.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'daysInStage',
      header: 'Days in Stage',
      render: (row: ActiveOnboarding) => (
        <span className="font-mono font-bold text-swiss-black/80">{row.daysInStage}d</span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row: ActiveOnboarding) => (
        <Link href={`/pnc/employees/${row.id}`} passHref>
          <Button variant="secondary" size="sm" className="h-8 py-0 px-3 border-2">
            View
          </Button>
        </Link>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="space-y-4 border-2 border-swiss-black bg-swiss-white p-6 shadow-md">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
          <LoadingSkeleton variant="title" className="w-1/4" />
          <LoadingSkeleton variant="title" className="w-1/3" />
        </div>
        <LoadingSkeleton variant="row" className="h-10 w-full" />
        <LoadingSkeleton variant="row" className="h-14 w-full" />
        <LoadingSkeleton variant="row" className="h-14 w-full" />
        <LoadingSkeleton variant="row" className="h-14 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-swiss-white border-4 border-swiss-black p-6 shadow-md">
      <div className="flex flex-col space-y-4">
        {/* Table Title and Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl font-black uppercase text-swiss-black leading-none">
            Active Onboardings
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center w-full md:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <Input
                placeholder="SEARCH BY NAME/EMAIL..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="h-10 text-xs py-1"
              />
            </div>
            {/* Status Dropdown */}
            <div className="relative">
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="h-10 px-4 text-xs font-extrabold uppercase bg-swiss-white border-2 border-swiss-black w-full sm:w-auto focus:outline-none focus:ring-4 focus:ring-swiss-accent/30"
              >
                <option value="ALL">ALL STATUSES</option>
                {Object.values(EmployeeStatus).map((status) => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stage Filter Tabs */}
        <div className="flex flex-wrap border-b-2 border-swiss-black overflow-x-auto gap-1">
          <button
            onClick={() => {
              setStageFilter('ALL')
              setCurrentPage(1)
            }}
            className={`px-4 py-2 text-xs font-black uppercase border-t-2 border-l-2 border-r-2 border-transparent transition-all -mb-[2px] ${
              stageFilter === 'ALL'
                ? 'border-swiss-black bg-swiss-black text-swiss-white'
                : 'text-swiss-black/60 hover:text-swiss-black hover:bg-swiss-muted/30'
            }`}
          >
            ALL STAGES
          </button>
          {Object.values(OnboardingStage).map((stage) => (
            <button
              key={stage}
              onClick={() => {
                setStageFilter(stage)
                setCurrentPage(1)
              }}
              className={`px-4 py-2 text-xs font-black uppercase border-t-2 border-l-2 border-r-2 border-transparent transition-all -mb-[2px] whitespace-nowrap ${
                stageFilter === stage
                  ? 'border-swiss-black bg-swiss-black text-swiss-white'
                  : 'text-swiss-black/60 hover:text-swiss-black hover:bg-swiss-muted/30'
              }`}
            >
              {stage.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Sorting Controls */}
      <div className="flex items-center gap-4 text-xs font-extrabold text-swiss-black/60">
        <span>SORT BY:</span>
        <button
          onClick={() => handleSort('name')}
          className={`uppercase underline underline-offset-4 ${
            sortField === 'name' ? 'text-swiss-accent font-black' : 'hover:text-swiss-black'
          }`}
        >
          Name {sortField === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
        </button>
        <button
          onClick={() => handleSort('dateOfJoining')}
          className={`uppercase underline underline-offset-4 ${
            sortField === 'dateOfJoining' ? 'text-swiss-accent font-black' : 'hover:text-swiss-black'
          }`}
        >
          DOJ {sortField === 'dateOfJoining' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
        </button>
        <button
          onClick={() => handleSort('daysInStage')}
          className={`uppercase underline underline-offset-4 ${
            sortField === 'daysInStage' ? 'text-swiss-accent font-black' : 'hover:text-swiss-black'
          }`}
        >
          Days in Stage {sortField === 'daysInStage' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
        </button>
      </div>

      {/* Main Table */}
      <Table
        columns={columns}
        data={paginatedData}
        keyExtractor={(row) => row.id}
        striped
        emptyMessage="No matching onboardings found"
      />

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t-2 border-swiss-black/10 pt-4 mt-4 select-none">
          <span className="text-xs font-bold text-swiss-black/60 uppercase">
            Page {currentPage} of {totalPages} ({totalItems} items)
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 text-[10px]"
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 text-[10px]"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
