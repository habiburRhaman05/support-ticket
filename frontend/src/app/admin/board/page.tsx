"use client"

import { Loader2, Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { AuthGuard } from "@/components/auth/AuthGuard"
import { KanbanBoard } from "@/components/board/KanbanBoard"
import { AppShell } from "@/components/layouts/AppShell"
import { NewTicketModal } from "@/components/tickets/NewTicketModal"
import { TicketDetailModal } from "@/components/tickets/TicketDetailModal"
import { CATEGORIES } from "@/components/tickets/ticket-bits"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/auth/useAuth"
import { useSubAccounts, useTeamMembers } from "@/hooks/query/useTeamMembers"
import { useMoveStage, useMyTickets, useTickets } from "@/hooks/query/useTickets"
import type { Ticket, TicketStage } from "@/types"

function OwnerBoard({ onOpen }: { onOpen: (t: Ticket) => void }) {
  const { user } = useAuth()
  const [filters, setFilters] = useState({ subAccountId: "", assigneeId: "", priority: "", category: "" })
  const { data, isLoading } = useTickets({
    limit: 100,
    ...(filters.subAccountId && { subAccountId: filters.subAccountId }),
    ...(filters.assigneeId && { assigneeId: filters.assigneeId }),
    ...(filters.priority && { priority: filters.priority }),
    ...(filters.category && { category: filters.category }),
  })
  const { data: team } = useTeamMembers()
  const { data: subAccounts } = useSubAccounts()
  const moveStage = useMoveStage()

  const onMove = (t: Ticket, stage: TicketStage) =>
    moveStage.mutate(
      { id: t.id, data: { stage } },
      {
        onSuccess: () => toast.success(`#${t.displayId} moved`),
        onError: (e: any) => toast.error(e?.response?.data?.error?.message || "Move failed"),
      },
    )

  const selectClass = "text-[12.5px] border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 focus:outline-none"

  return (
    <>
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <select value={filters.subAccountId} onChange={(e) => setFilters({ ...filters, subAccountId: e.target.value })} className={selectClass}>
          <option value="">All clients</option>
          {subAccounts?.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={filters.assigneeId} onChange={(e) => setFilters({ ...filters, assigneeId: e.target.value })} className={selectClass}>
          <option value="">All assignees</option>
          {team?.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} className={selectClass}>
          <option value="">All priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className={selectClass}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-gray-300" /></div>
      ) : (
        <KanbanBoard tickets={data?.tickets ?? []} role={user?.role} onOpen={onOpen} onMove={onMove} />
      )}
    </>
  )
}

function TeamBoard({ onOpen }: { onOpen: (t: Ticket) => void }) {
  const { user } = useAuth()
  const { data: tickets, isLoading } = useMyTickets()
  const moveStage = useMoveStage()

  const onMove = (t: Ticket, stage: TicketStage) =>
    moveStage.mutate(
      { id: t.id, data: { stage } },
      {
        onSuccess: () => toast.success(`#${t.displayId} moved`),
        onError: (e: any) => toast.error(e?.response?.data?.error?.message || "Move failed"),
      },
    )

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-gray-300" /></div>
  return <KanbanBoard tickets={tickets ?? []} role={user?.role} onOpen={onOpen} onMove={onMove} />
}

function BoardPage() {
  const { isOwner } = useAuth()
  const [openTicketId, setOpenTicketId] = useState<string | null>(null)
  const [newTicketOpen, setNewTicketOpen] = useState(false)

  return (
    <AppShell
      title={isOwner ? "Support board" : "My tickets"}
      subtitle={isOwner ? "Every ticket across the agency, in one pipeline." : "Tickets assigned to you — move them through the pipeline up to Review."}
      actions={
        <Button onClick={() => setNewTicketOpen(true)} className="rounded-xl bg-black hover:bg-gray-800 text-white h-10">
          <Plus className="w-4 h-4 mr-1.5" /> New ticket
        </Button>
      }
    >
      {isOwner ? <OwnerBoard onOpen={(t) => setOpenTicketId(t.id)} /> : <TeamBoard onOpen={(t) => setOpenTicketId(t.id)} />}
      {openTicketId && <TicketDetailModal ticketId={openTicketId} onClose={() => setOpenTicketId(null)} />}
      {newTicketOpen && <NewTicketModal onClose={() => setNewTicketOpen(false)} />}
    </AppShell>
  )
}

export default function AdminBoardPage() {
  return (
    <AuthGuard allowedRoles={["AGENCY_OWNER", "TEAM_MEMBER"]}>
      <BoardPage />
    </AuthGuard>
  )
}
