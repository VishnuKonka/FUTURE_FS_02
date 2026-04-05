import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { leadsAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { STATUS_OPTIONS, STATUS_CONFIG, formatDate } from '../utils/helpers';

const COLUMN_LABELS = {
  New: 'New',
  Contacted: 'Contacted',
  Qualified: 'Qualified',
  Converted: 'Converted',
  Lost: 'Lost',
};

export default function Kanban() {
  const [columns, setColumns] = useState(
    Object.fromEntries(STATUS_OPTIONS.map(s => [s, []]))
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadsAPI.getAll({ limit: 200 }).then(res => {
      const grouped = Object.fromEntries(STATUS_OPTIONS.map(s => [s, []]));
      res.data.leads.forEach(lead => {
        if (grouped[lead.status]) grouped[lead.status].push(lead);
      });
      setColumns(grouped);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load leads');
      setLoading(false);
    });
  }, []);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) return;

    const srcCol = [...columns[source.droppableId]];
    const destCol = source.droppableId === destination.droppableId ? srcCol : [...columns[destination.droppableId]];

    const [moved] = srcCol.splice(source.index, 1);
    const updatedLead = { ...moved, status: destination.droppableId };
    destCol.splice(destination.index, 0, updatedLead);

    setColumns(prev => ({
      ...prev,
      [source.droppableId]: srcCol,
      [destination.droppableId]: destCol,
    }));

    try {
      await leadsAPI.update(draggableId, { status: destination.droppableId });
      toast.success(`Moved to ${destination.droppableId}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const colColors = {
    New: 'border-blue-300 dark:border-blue-700',
    Contacted: 'border-amber-300 dark:border-amber-700',
    Qualified: 'border-purple-300 dark:border-purple-700',
    Converted: 'border-emerald-300 dark:border-emerald-700',
    Lost: 'border-red-300 dark:border-red-700',
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Kanban Board</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Drag and drop leads to update their status</p>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUS_OPTIONS.map(s => (
            <div key={s} className="flex-shrink-0 w-64">
              <div className="skeleton h-6 w-24 mb-3" />
              <div className="space-y-2">
                {[1,2].map(i => <div key={i} className="skeleton h-28 rounded-xl" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STATUS_OPTIONS.map(status => (
              <div key={status} className="flex-shrink-0 w-64">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2 h-2 rounded-full ${STATUS_CONFIG[status]?.dot}`} />
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{COLUMN_LABELS[status]}</h3>
                  <span className="ml-auto text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-full px-2 py-0.5">
                    {columns[status]?.length}
                  </span>
                </div>
                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[120px] rounded-2xl p-2 transition-colors duration-150 ${
                        snapshot.isDraggingOver
                          ? 'bg-brand-50 dark:bg-brand-900/20'
                          : 'bg-slate-100/60 dark:bg-slate-800/40'
                      }`}
                    >
                      {columns[status]?.map((lead, index) => (
                        <Draggable key={lead._id} draggableId={lead._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`card p-3.5 mb-2 cursor-grab active:cursor-grabbing transition-shadow ${
                                snapshot.isDragging ? 'shadow-card-hover rotate-1' : ''
                              } border-t-2 ${colColors[status]}`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-700 dark:text-brand-300 text-xs font-bold uppercase flex-shrink-0">
                                  {lead.name[0]}
                                </div>
                                <div className="min-w-0">
                                  <Link
                                    to={`/leads/${lead._id}`}
                                    className="text-sm font-medium text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 truncate block"
                                    onClick={e => e.stopPropagation()}
                                  >
                                    {lead.name}
                                  </Link>
                                </div>
                              </div>
                              <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{lead.email}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-slate-300 dark:text-slate-600">{lead.source}</span>
                                <span className="text-xs text-slate-300 dark:text-slate-600">{formatDate(lead.createdAt)}</span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
