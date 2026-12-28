import EditProjects from '@/components/Dashboard/EditProjects'
import React from 'react'

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="py-10">
        <EditProjects id={id} />
    </div>
  )
}
