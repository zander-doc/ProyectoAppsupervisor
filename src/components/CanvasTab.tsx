import React, { useState } from 'react';
import { CanvasItem } from '../types';
import * as Icons from 'lucide-react';

interface CanvasTabProps {
  items: CanvasItem[];
  onUpdateItems: (updated: CanvasItem[]) => void;
}

export function CanvasIcon({ name, className }: { name: string; className?: string }) {
  // @ts-ignore
  const IconComponent = Icons[name] || Icons.HelpCircle;
  return <IconComponent className={className} />;
}

export default function CanvasTab({ items, onUpdateItems }: CanvasTabProps) {
  const [selectedItem, setSelectedItem] = useState<CanvasItem | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);

  const handleSelectBlock = (item: CanvasItem) => {
    setSelectedItem(item);
    setEditingContent(item.content.join('\n'));
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    if (!selectedItem) return;
    const newContent = editingContent
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const updatedItems = items.map((it) =>
      it.id === selectedItem.id ? { ...it, content: newContent } : it
    );
    onUpdateItems(updatedItems);
    setSelectedItem({ ...selectedItem, content: newContent });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6" id="canvas-tab">
      <div className="bg-slate-800/60 border border-slate-700 rounded-none p-5 mb-4">
        <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2 mb-2">
          <Icons.Info className="w-5 h-5 text-orange-500" />
          <span>Lienzo de Gestión del Proyecto (Project Canvas)</span>
        </h3>
        <p className="text-slate-300 text-sm leading-relaxed">
          <span>Este lienzo representa la espina dorsal estratégica de la obra para la </span>
          <strong className="text-white">Capilla de Villa de Cura</strong>
          <span>. Haz clic en cualquiera de los bloques de abajo para inspeccionar sus detalles, realizar modificaciones en tiempo real o agregar especificaciones para la reunión de de equipo.</span>
        </p>
      </div>

      {/* Grid de 3x3 del Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          // Dynamic left border colors exactly following the Geometric Balance theme
          let borderClass = 'border-l-4 border-slate-600';
          if (item.id === '01' || item.id === '05') {
            borderClass = 'border-l-4 border-orange-500';
          } else if (item.id === '07') {
            borderClass = 'border-l-4 border-red-500';
          }

          return (
            <div
              key={item.id}
              id={`canvas-block-${item.id}`}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectBlock(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectBlock(item);
                }
              }}
              className={`text-left bg-slate-800/40 ${borderClass} hover:border-orange-500 hover:bg-slate-800/70 transition-all duration-300 rounded-none p-5 flex flex-col justify-between group min-h-[18rem] md:min-h-[19.5rem] h-auto pb-5 relative cursor-pointer focus:outline-none`}
            >
              <div className="w-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-slate-700 text-slate-300 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                    <CanvasIcon name={item.icon} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-medium text-slate-400 bg-slate-900 px-2 py-0.5 rounded-none">
                    <span>Bloque {item.id.toUpperCase()}</span>
                  </span>
                </div>
                <h4 className="font-display font-black text-white text-sm tracking-wide mb-3 group-hover:text-orange-400 transition-colors uppercase">
                  {item.title}
                </h4>
                <ul className="space-y-2 text-xs text-slate-400 line-clamp-4">
                  {item.content.map((text, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                      <span className="text-orange-500 select-none font-bold">•</span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="w-full flex items-center justify-between text-xs text-orange-500 font-bold mt-4 pt-3 border-t border-slate-700/60">
                <span>INSPECCIONAR BLOQUE</span>
                <Icons.ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal/Slide-over de Detalles */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 rounded-none max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-800" id="canvas-detail-modal">
            {/* Header del Modal */}
            <div className="bg-slate-800 text-white p-6 flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-700 text-orange-400">
                  <CanvasIcon name={selectedItem.icon} className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-mono text-orange-500 uppercase tracking-widest font-bold">
                    <span>Lienzo de Proyecto • Bloque {selectedItem.id}</span>
                  </p>
                  <h3 className="font-display font-black text-lg uppercase tracking-tight">{selectedItem.title}</h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-700 transition-colors"
              >
                <Icons.X className="w-6 h-6" />
              </button>
            </div>

            {/* Cuerpo del Modal */}
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {isEditing ? (
                <div key="canvas-editing-container" className="space-y-3">
                  <label htmlFor="canvas-edit-textarea" className="block text-sm font-semibold text-slate-350">
                    Modificar contenido (un elemento por línea):
                  </label>
                  <textarea
                    id="canvas-edit-textarea"
                    name="canvasEditContent"
                    rows={8}
                    className="w-full p-4 bg-slate-950 border border-slate-700 text-slate-100 rounded-none font-mono text-sm focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    placeholder="Escribe cada punto del canvas en una línea diferente..."
                  />
                  <p className="text-xs text-slate-550">
                    Tip: Presiona Enter para agregar un nuevo punto o entregable en la lista.
                  </p>
                </div>
              ) : (
                <div key="canvas-viewing-container" className="space-y-4">
                  <p className="text-sm text-slate-400 italic">
                    Aspectos incluidos en la planificación del equipo para este bloque:
                  </p>
                  <ul className="space-y-3">
                    {selectedItem.content.map((point, index) => (
                      <li key={`point-${index}`} className="flex items-start gap-3 bg-slate-800/50 p-3 rounded-none border border-slate-700">
                        <div className="mt-1 p-1 bg-orange-500/10 text-orange-500 shrink-0">
                          <Icons.Check className="w-3.5 h-3.5 font-bold" />
                        </div>
                        <span className="text-slate-300 text-sm leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer del Modal */}
            <div className="bg-slate-800/40 px-6 py-4 border-t border-slate-800 flex items-center justify-between">
              {isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-slate-700 rounded-none text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-none text-sm font-black uppercase tracking-wider transition-colors flex items-center gap-2"
                  >
                    <Icons.Save className="w-4 h-4" />
                    Guardar Cambios
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-500 font-mono uppercase">
                    Última actualización local: En tiempo real
                  </p>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-5 py-2 bg-slate-850 hover:bg-slate-800 text-orange-500 border border-slate-700 rounded-none text-sm font-black uppercase tracking-wider transition-colors flex items-center gap-2"
                  >
                    <Icons.Edit2 className="w-4 h-4" />
                    Editar Bloque
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
