import { useState } from 'react';
import { useMessages, useMarkMessageRead, useDeleteMessage } from '@/api/messages';
import { AdminTable } from '@/admin/components/AdminTable';
import { AdminDialog } from '@/admin/components/AdminDialog';
import { ConfirmDialog } from '@/admin/components/ConfirmDialog';
import type { ContactMessage } from '@/types';

export function Messages() {
  const { data: messages = [], isLoading } = useMessages();
  const markReadMutation = useMarkMessageRead();
  const deleteMutation = useDeleteMessage();

  const [viewing, setViewing] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  function openMessage(message: ContactMessage) {
    setViewing(message);
    if (!message.isRead) {
      markReadMutation.mutate(message.id);
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        setViewing(null);
      },
    });
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Messages</h1>

      <div className="mt-6">
        <AdminTable<ContactMessage>
          columns={[
            {
              key: 'subject',
              header: 'Subject',
              render: (row) => (
                <button
                  type="button"
                  onClick={() => openMessage(row)}
                  className={`text-left hover:underline ${row.isRead ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-semibold text-slate-900 dark:text-slate-100'}`}
                >
                  {row.isRead ? '' : '● '}
                  {row.subject}
                </button>
              ),
            },
            { key: 'name', header: 'From' },
            { key: 'email', header: 'Email' },
            { key: 'createdAt', header: 'Received', render: (row) => new Date(row.createdAt).toLocaleDateString() },
          ]}
          rows={messages}
          getRowId={(row) => row.id}
          onDelete={setDeleteTarget}
          isLoading={isLoading}
          emptyMessage="No messages yet."
        />
      </div>

      <AdminDialog open={viewing !== null} onClose={() => setViewing(null)} titleId="message-dialog-title">
        {viewing && (
          <>
            <h2 id="message-dialog-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {viewing.subject}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {viewing.name} &lt;{viewing.email}&gt; — {new Date(viewing.createdAt).toLocaleString()}
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{viewing.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(viewing);
                  setViewing(null);
                }}
                className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </>
        )}
      </AdminDialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete message"
        message={`Delete the message from "${deleteTarget?.name ?? ''}"? This can't be undone.`}
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
