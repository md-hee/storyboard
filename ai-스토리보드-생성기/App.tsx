import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Scene, Composition } from './types';
import { DEFAULT_COLUMNS, COMPOSITION_OPTIONS, ICONS } from './constants';
import { spellCheck } from './services/geminiService';

// --- HELPER FUNCTIONS & COMPONENTS ---

const getCompositionSummary = (composition: Composition): string => {
    const { direction, angle, framing, layout, lighting } = composition;
    const parts = [
        direction.join(', '),
        angle,
        framing,
        layout.join(', '),
        lighting.join(', ')
    ].filter(p => p && p.length > 0);
    return parts.join(' | ');
};

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}
const Modal: React.FC<ModalProps> = ({ onClose, children, title }) => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
                <h2 className="text-xl font-bold text-white">{title}</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    {ICONS.close}
                </button>
            </div>
            <div className="p-6 overflow-y-auto">{children}</div>
        </div>
    </div>
);

const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <Modal onClose={onClose} title="AI 스토리보드 생성기 사용법">
        <div className="prose prose-invert max-w-none text-gray-300">
            <h3>환영합니다!</h3>
            <p>이 애플리케이션은 상세한 스토리보드를 효율적으로 만들 수 있도록 도와줍니다.</p>
            <h4>주요 기능</h4>
            <ul>
                <li><strong>씬 추가/삭제:</strong> '+ 씬 추가' 버튼으로 새 행을 추가하고, 각 행의 휴지통 아이콘으로 삭제할 수 있습니다.</li>
                <li><strong>이미지 업로드:</strong> '이미지' 열에서 "클릭 또는 붙여넣기" 영역을 클릭하여 파일을 선택하거나, 클립보드의 이미지를 직접 붙여넣을 수 있습니다.</li>
                <li><strong>상세 구도 설정:</strong> '구도' 열의 "구도 설정" 버튼으로 아래 항목을 상세히 조절할 수 있습니다. 각 항목에 대한 설명이 제공됩니다.
                    <ul>
                        <li><strong>방향:</strong> 피사체 기준 카메라 방향</li>
                        <li><strong>화각:</strong> 렌즈 초점 거리 (예: 광각, 망원)</li>
                        <li><strong>프레이밍:</strong> 샷에 피사체가 얼마나 보이는지 (예: 클로즈업, 롱샷)</li>
                        <li><strong>구성:</strong> 삼분할, 대칭 등 구도 규칙</li>
                        <li><strong>조명:</strong> 하이키, 역광 등 조명 스타일</li>
                    </ul>
                </li>
                <li><strong>AI 맞춤법 검사:</strong> '대사' 열에 텍스트를 입력하고 세로로 된 "맞춤법 검사" 버튼을 누르면 AI가 맞춤법과 문법 오류를 수정합니다. (API 키 필요)</li>
                 <li><strong>출력하기:</strong> '출력하기' 버튼을 누르면 전체 스토리보드가 복사 가능한 표 형태로 생성됩니다. 이 표를 복사하여 워드 프로세서 등에 붙여넣을 수 있습니다.</li>
            </ul>
            <h4>최상의 결과를 위한 팁</h4>
            <p>먼저 몇 개의 씬을 추가하여 스토리의 윤곽을 잡은 후, 각 씬의 세부 사항을 채워나가는 것이 좋습니다.</p>
        </div>
    </Modal>
);

interface CompositionEditorProps {
    composition: Composition;
    onSave: (newComposition: Composition) => void;
    onClose: () => void;
}
const CompositionEditor: React.FC<CompositionEditorProps> = ({ composition, onSave, onClose }) => {
    const [currentComposition, setCurrentComposition] = useState<Composition>(composition);

    const handleCheckboxChange = (category: keyof Composition, value: string) => {
        setCurrentComposition(prev => {
            const currentValues = prev[category] as string[];
            const newValues = currentValues.includes(value) ? currentValues.filter(v => v !== value) : [...currentValues, value];
            return { ...prev, [category]: newValues };
        });
    };

    const handleRadioChange = (category: keyof Composition, value: string) => {
        setCurrentComposition(prev => ({ ...prev, [category]: value }));
    };

    const renderCheckboxGroup = (title: string, category: 'direction' | 'layout' | 'lighting') => (
        <div className="mb-6"><h4 className="font-semibold text-lg text-cyan-400 mb-2">{title}</h4><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{COMPOSITION_OPTIONS[category].map(option => (<label key={option.name} className="flex flex-col space-y-1 bg-gray-700 p-3 rounded-md cursor-pointer hover:bg-gray-600 transition-colors"><div className="flex items-center space-x-2"><input type="checkbox" className="form-checkbox h-5 w-5 rounded bg-gray-900 border-gray-600 text-cyan-500 focus:ring-cyan-600" checked={(currentComposition[category] as string[]).includes(option.name)} onChange={() => handleCheckboxChange(category, option.name)} /><span className="text-gray-200 font-medium">{option.name}</span></div><p className="text-xs text-gray-400 pl-7">{option.description}</p></label>))}</div></div>
    );

    const renderRadioGroup = (title: string, category: 'angle' | 'framing') => (
        <div className="mb-6"><h4 className="font-semibold text-lg text-cyan-400 mb-2">{title}</h4><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{COMPOSITION_OPTIONS[category].map(option => (<label key={option.name} className="flex flex-col space-y-1 bg-gray-700 p-3 rounded-md cursor-pointer hover:bg-gray-600 transition-colors"><div className="flex items-center space-x-2"><input type="radio" name={category} className="form-radio h-5 w-5 bg-gray-900 border-gray-600 text-cyan-500 focus:ring-cyan-600" checked={currentComposition[category] === option.name} onChange={() => handleRadioChange(category, option.name)} /><span className="text-gray-200 font-medium">{option.name}</span></div><p className="text-xs text-gray-400 pl-7">{option.description}</p></label>))}</div></div>
    );

    return (
        <Modal onClose={onClose} title="구도 설정">
            {renderCheckboxGroup('방향', 'direction')}
            {renderRadioGroup('화각', 'angle')}
            {renderRadioGroup('프레이밍', 'framing')}
            {renderCheckboxGroup('구성', 'layout')}
            {renderCheckboxGroup('조명', 'lighting')}
            <div className="flex justify-end pt-4 border-t border-gray-700 mt-2">
                <button onClick={() => onSave(currentComposition)} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">구도 저장</button>
            </div>
        </Modal>
    );
};

interface ExportModalProps {
  onClose: () => void;
  scenes: Scene[];
  columns: string[];
}
const ExportModal: React.FC<ExportModalProps> = ({ onClose, scenes, columns }) => {
    const tableRef = useRef<HTMLTableElement>(null);
    const [copyStatus, setCopyStatus] = useState('클립보드에 복사');

    const columnKeyMap: { [key: string]: string } = { '씬 번호': 'sceneNumber', '이미지': 'image', '구도': 'composition', '행동': 'action', '대사': 'dialogue' };

    const handleCopy = () => {
        if (!tableRef.current) return;
        const html = tableRef.current.outerHTML;
        try {
            const blob = new Blob([html], { type: 'text/html' });
            const item = new ClipboardItem({ [blob.type]: blob });
            navigator.clipboard.write([item]).then(() => {
                setCopyStatus('복사 완료!');
                setTimeout(() => setCopyStatus('클립보드에 복사'), 2000);
            }, () => { throw new Error("Clipboard write failed"); });
        } catch (e) {
            console.error("Clipboard API failed, using fallback.", e);
            const listener = (ev: ClipboardEvent) => {
                ev.preventDefault();
                ev.clipboardData?.setData('text/html', html);
                ev.clipboardData?.setData('text/plain', html);
            };
            document.addEventListener('copy', listener);
            document.execCommand('copy');
            document.removeEventListener('copy', listener);
            setCopyStatus('복사 완료!');
            setTimeout(() => setCopyStatus('클립보드에 복사'), 2000);
        }
    };

    return (
        <Modal onClose={onClose} title="스토리보드 출력하기">
            <div className="bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-300 mb-4">아래 표를 복사하여 워드 프로세서나 다른 애플리케이션에 붙여넣을 수 있습니다. (이미지는 일부 앱에서 지원되지 않을 수 있습니다)</p>
                <div className="overflow-auto max-h-[60vh] bg-white text-black p-2 rounded">
                    <table ref={tableRef} border={1} style={{ borderCollapse: 'collapse', width: '100%', color: 'black', fontSize: '12px' }}>
                        <thead><tr>{columns.map(col => <th key={col} style={{ padding: '8px', border: '1px solid #ccc', backgroundColor: '#f2f2f2', textAlign: 'left' }}>{col}</th>)}</tr></thead>
                        <tbody>
                            {scenes.map(scene => (<tr key={scene.id}>
                                {columns.map(col => {
                                    const columnKey = columnKeyMap[col] || col.replace(/\s+/g, '');
                                    let content: React.ReactNode = scene[columnKey] || '';
                                    if (col === '이미지' && scene.image) {
                                        content = <img src={scene.image} alt={`Scene ${scene.sceneNumber}`} style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'contain' }} />;
                                    } else if (col === '구도') {
                                        content = getCompositionSummary(scene.composition).split(' | ').map((part, i) => <div key={i}>{part}</div>);
                                    } else if (col === '씬 번호') {
                                        content = scene.sceneNumber;
                                    } else if (typeof scene[columnKey] === 'string') {
                                        content = (scene[columnKey] as string).split('\n').map((line, i) => <div key={i}>{line || <br/>}</div>);
                                    }
                                    return <td key={`${scene.id}-${col}`} style={{ padding: '8px', border: '1px solid #ccc', verticalAlign: 'top' }}>{content}</td>;
                                })}
                            </tr>))}
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-end pt-4 mt-4 border-t border-gray-600">
                    <button onClick={handleCopy} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">{copyStatus}</button>
                </div>
            </div>
        </Modal>
    );
};

// --- App Component ---

export default function App() {
    const createNewScene = (sceneNumber: number): Scene => ({
        id: crypto.randomUUID(), sceneNumber, image: null,
        composition: { direction: [], angle: COMPOSITION_OPTIONS.angle[2].name, framing: COMPOSITION_OPTIONS.framing[3].name, layout: [], lighting: [] },
        action: '', dialogue: '',
    });

    const [scenes, setScenes] = useState<Scene[]>([createNewScene(1)]);
    const columns = DEFAULT_COLUMNS;
    const [isHelpModalOpen, setHelpModalOpen] = useState(false);
    const [isExportModalOpen, setExportModalOpen] = useState(false);
    const [editingComposition, setEditingComposition] = useState<{ sceneId: string, composition: Composition } | null>(null);

    const addScene = () => setScenes(prev => [...prev, createNewScene(prev.length + 1)]);

    const deleteScene = (id: string) => {
        setScenes(prev => prev.filter(scene => scene.id !== id).map((scene, index) => ({ ...scene, sceneNumber: index + 1 })));
    };

    const updateSceneValue = useCallback(<K extends keyof Scene>(id: string, key: K, value: Scene[K]) => {
        setScenes(prev => prev.map(scene => scene.id === id ? { ...scene, [key]: value } : scene));
    }, []);

    const saveComposition = (newComposition: Composition) => {
        if (editingComposition) {
            updateSceneValue(editingComposition.sceneId, 'composition', newComposition);
            setEditingComposition(null);
        }
    };

    const Header = () => (
        <header className="flex justify-between items-center p-4 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-700">
            <h1 className="text-2xl font-bold text-white">AI 스토리보드 생성기</h1>
            <button onClick={() => setHelpModalOpen(true)} className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-700">{ICONS.help}<span>사용법</span></button>
        </header>
    );

    const TableCell = React.memo(({ children }: { children: React.ReactNode }) => <td className="border border-gray-700 p-2 align-top">{children}</td>);

    const ImageCell = React.memo(({ scene, onUpdate }: { scene: Scene, onUpdate: typeof updateSceneValue }) => {
        const fileInputRef = useRef<HTMLInputElement>(null);
    
        const processFile = (file: File | null) => {
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => onUpdate(scene.id, 'image', event.target?.result as string);
                reader.readAsDataURL(file);
            }
        };
    
        const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            processFile(e.target.files?.[0] ?? null);
        };
    
        const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
            const items = e.clipboardData.items;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const file = items[i].getAsFile();
                    processFile(file);
                    e.preventDefault();
                    return;
                }
            }
        };
    
        const handleClick = () => fileInputRef.current?.click();
    
        return (
            <div className="w-48 h-48 flex items-center justify-center">
                <div
                    className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-cyan-500 transition-colors relative group bg-gray-800"
                    onClick={handleClick}
                    onPaste={handlePaste}
                    tabIndex={0}
                    role="button"
                    aria-label={`씬 ${scene.sceneNumber} 이미지 업로드`}
                >
                    {scene.image ? (
                        <>
                            <img src={scene.image} alt={`씬 ${scene.sceneNumber}`} className="max-w-full max-h-full object-contain rounded-md" />
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-sm">이미지 변경</span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center text-gray-500 p-2">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <span className="text-sm">클릭 또는 붙여넣기</span>
                        </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </div>
            </div>
        );
    });

    const CompositionCell = React.memo(({ scene, onEdit }: { scene: Scene, onEdit: () => void }) => {
        const summary = useMemo(() => getCompositionSummary(scene.composition), [scene.composition]);
        return (<div className="w-64"><button onClick={onEdit} className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center text-sm mb-2">{ICONS.edit} 구도 설정</button><p className="text-xs text-gray-400 break-words">{summary || '클릭하여 구도 설정'}</p></div>);
    });

    const DialogueCell = React.memo(({ scene, onUpdate }: { scene: Scene, onUpdate: typeof updateSceneValue }) => {
        const [isLoading, setIsLoading] = useState(false);
        const [error, setError] = useState('');
        const [localValue, setLocalValue] = useState(scene.dialogue);
        const isComposing = useRef(false);

        useEffect(() => {
            if (!isComposing.current) {
                setLocalValue(scene.dialogue);
            }
        }, [scene.dialogue]);

        const handleSpellCheck = async () => {
            setIsLoading(true);
            setError('');
            try {
                const correctedText = await spellCheck(localValue);
                onUpdate(scene.id, 'dialogue', correctedText);
            } catch (err: any) {
                setError(err.message || '오류가 발생했습니다.');
            } finally {
                setIsLoading(false);
            }
        };
        
        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setLocalValue(e.target.value);
        };

        const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
            if (isComposing.current) {
                isComposing.current = false;
            }
            if (scene.dialogue !== e.currentTarget.value) {
                onUpdate(scene.id, 'dialogue', e.currentTarget.value);
            }
        };

        const handleCompositionStart = () => {
            isComposing.current = true;
        };

        const handleCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
            isComposing.current = false;
            // Do not propagate changes on composition end, as it causes re-renders
            // that break IME input. The final value will be sent onBlur.
        };

        return (
            <div className="w-72">
                <div className="flex items-stretch">
                    <textarea
                        value={localValue}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        onCompositionStart={handleCompositionStart}
                        onCompositionEnd={handleCompositionEnd}
                        className="flex-grow w-full h-32 bg-gray-800 border border-gray-600 rounded-l-md p-2 focus:ring-cyan-500 focus:border-cyan-500 text-sm border-r-0 focus:relative focus:z-10"
                        placeholder="대사를 입력하세요..."
                    />
                    <button
                        onClick={handleSpellCheck}
                        disabled={isLoading || !process.env.API_KEY}
                        className="w-10 flex-shrink-0 bg-teal-600 hover:bg-teal-700 text-white font-bold p-1 rounded-r-md transition-colors flex items-center justify-center text-sm disabled:bg-gray-500 disabled:cursor-not-allowed border border-l-0 border-gray-600"
                        aria-label="맞춤법 검사"
                    >
                        {isLoading ? ICONS.spinner : <span className="[writing-mode:vertical-rl] text-xs tracking-wider">맞춤법 검사</span>}
                    </button>
                </div>
                {!process.env.API_KEY && <p className="text-xs text-yellow-500 mt-1">API_KEY가 설정되지 않았습니다.</p>}
                {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
        );
    });

    const TextCell = React.memo(({ scene, columnKey, placeholder, onUpdate, className }: { scene: Scene, columnKey: string, placeholder: string, onUpdate: typeof updateSceneValue, className?: string }) => {
        const [localValue, setLocalValue] = useState(scene[columnKey] || '');
        const isComposing = useRef(false);

        useEffect(() => {
            if (!isComposing.current) {
                setLocalValue(scene[columnKey] || '');
            }
        }, [scene[columnKey]]);

        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setLocalValue(e.target.value);
        };

        const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
            if (isComposing.current) {
                isComposing.current = false;
            }
             if (scene[columnKey] !== e.currentTarget.value) {
                onUpdate(scene.id, columnKey, e.currentTarget.value);
            }
        };

        const handleCompositionStart = () => {
            isComposing.current = true;
        };

        const handleCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
            isComposing.current = false;
            // Do not propagate changes on composition end, as it causes re-renders
            // that break IME input. The final value will be sent onBlur.
        };

        return (
            <div className="w-72">
                <textarea
                    value={localValue}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onCompositionStart={handleCompositionStart}
                    onCompositionEnd={handleCompositionEnd}
                    className={`w-full bg-gray-800 border border-gray-600 rounded-md p-2 focus:ring-cyan-500 focus:border-cyan-500 text-sm ${className || 'h-48'}`}
                    placeholder={placeholder}
                />
            </div>
        );
    });

    const columnKeyMap: { [key: string]: string } = { '씬 번호': 'sceneNumber', '이미지': 'image', '구도': 'composition', '행동': 'action', '대사': 'dialogue' };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100">
            <Header />
            <main className="p-4">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-700 table-auto">
                        <thead><tr className="bg-gray-800">{columns.map(col => <th key={col} className="border border-gray-700 p-2 text-left font-semibold">{col}</th>)}<th className="border border-gray-700 p-2 w-16"></th></tr></thead>
                        <tbody>
                            {scenes.map(scene => (
                                <tr key={scene.id} className="hover:bg-gray-800/50">
                                    {columns.map(col => {
                                        const columnKey = columnKeyMap[col];
                                        return (
                                            <TableCell key={`${scene.id}-${col}`}>
                                                {col === '씬 번호' && <span className="font-bold text-lg flex items-center justify-center h-full">{scene.sceneNumber}</span>}
                                                {col === '이미지' && <ImageCell scene={scene} onUpdate={updateSceneValue} />}
                                                {col === '구도' && <CompositionCell scene={scene} onEdit={() => setEditingComposition({ sceneId: scene.id, composition: scene.composition })} />}
                                                {col === '대사' && <DialogueCell scene={scene} onUpdate={updateSceneValue} />}
                                                {col === '행동' && <TextCell scene={scene} columnKey="action" placeholder="행동을 입력하세요..." onUpdate={updateSceneValue} className="h-32" />}
                                            </TableCell>
                                        );
                                    })}
                                    <TableCell><button onClick={() => deleteScene(scene.id)} className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-gray-700">{ICONS.delete}</button></TableCell>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-4 flex space-x-2">
                    <button onClick={addScene} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center">{ICONS.add} 씬 추가</button>
                    <button onClick={() => setExportModalOpen(true)} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center">{ICONS.export} 출력하기</button>
                </div>
            </main>
            {isHelpModalOpen && <HelpModal onClose={() => setHelpModalOpen(false)} />}
            {isExportModalOpen && <ExportModal scenes={scenes} columns={columns} onClose={() => setExportModalOpen(false)} />}
            {editingComposition && <CompositionEditor composition={editingComposition.composition} onSave={saveComposition} onClose={() => setEditingComposition(null)} />}
        </div>
    );
}
