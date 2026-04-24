import { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  DndContext,
  closestCorners,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates
} from '@dnd-kit/sortable';
import {
  CSS
} from '@dnd-kit/utilities';
import axios from 'axios';

// Card Component
function Card({ card, onCardClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-3 mx-1 rounded-xl shadow-sm border border-gray-200 cursor-grab hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-200 ${
        isDragging ? 'opacity-50' : ''
      }`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onCardClick(card);
      }}
      role="button"
      tabIndex={0}
    >
      <h4 className="font-medium text-gray-900 mb-2 text-sm">{card.title}</h4>
      {card.description && (
        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{card.description}</p>
      )}

      {/* Checklists preview */}
      {card.checklists && card.checklists.length > 0 && (
        <div className="mb-2">
          {card.checklists.map((checklist) => {
            const completed = checklist.items.filter(item => item.completed).length;
            const total = checklist.items.length;
            return (
              <div key={checklist.id} className="text-xs text-gray-500 mb-1 flex items-center">
                <span className="mr-1">☑</span>
                {completed}/{total} {checklist.title}
              </div>
            );
          })}
        </div>
      )}

      {/* Assigned users */}
      {card.assignedUsers && card.assignedUsers.length > 0 && (
        <div className="flex -space-x-1">
          {card.assignedUsers.slice(0, 3).map((user) => (
            <div
              key={user.id}
              className="w-6 h-6 rounded-full bg-[#0079bf] flex items-center justify-center text-white text-xs font-medium border-2 border-white"
              title={user.name}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          ))}
          {card.assignedUsers.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs text-gray-600 border-2 border-white">
              +{card.assignedUsers.length - 3}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// List Component
function List({ list, cards, onCardClick, onAddCard, onEditList, onDeleteList }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `list-${list.id}`
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-[#ebecf0] p-4 rounded-3xl w-80 min-w-[20rem] flex-shrink-0 shadow-lg hover:shadow-xl transition-shadow ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <h3 className="font-semibold text-gray-800 text-sm">{list.title}</h3>
        <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
          {cards.length}
        </span>
        <div className="flex items-center space-x-1 ml-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEditList(list.id);
            }}
            className="text-gray-500 hover:text-gray-700 text-sm p-1 rounded hover:bg-gray-100 transition-colors"
            title="Edit list"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteList(list.id);
            }}
            className="text-gray-500 hover:text-red-600 text-sm p-1 rounded hover:bg-gray-100 transition-colors"
            title="Delete list"
          >
            🗑️
          </button>
        </div>
      </div>

      <SortableContext
        items={cards.map(c => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 mb-4">
          {cards.map((card) => (
            <Card key={card.id} card={card} onCardClick={onCardClick} />
          ))}
        </div>
      </SortableContext>

      <button
        onClick={() => onAddCard(list.id)}
        className="w-full mt-3 p-2 text-left text-gray-600 hover:bg-gray-200 rounded text-sm font-medium transition-colors"
      >
        + Add a card
      </button>
    </div>
  );
}

// Card Modal Component
function CardModal({ card, isOpen, onClose, onUpdateCard }) {
  const [editedCard, setEditedCard] = useState(card || {});
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [showUserSelector, setShowUserSelector] = useState(false);
  const cardIdForSync = card?.id;

  const mockUsers = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Smith' },
    { id: 3, name: 'Bob Johnson' },
    { id: 4, name: 'Alice Brown' }
  ];

  useEffect(() => {
    if (cardIdForSync && editedCard?.id !== cardIdForSync) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEditedCard(card);
    }
  }, [cardIdForSync, card, editedCard?.id]);

  const handleSave = () => {
    onUpdateCard(editedCard);
    onClose();
  };

  const addChecklist = () => {
    if (!newChecklistTitle.trim()) return;

    const newChecklist = {
      id: Date.now(),
      title: newChecklistTitle,
      items: []
    };

    setEditedCard({
      ...editedCard,
      checklists: [...(editedCard.checklists || []), newChecklist]
    });
    setNewChecklistTitle('');
  };

  const addChecklistItem = (checklistId) => {
    if (!newChecklistItem.trim()) return;

    const updatedChecklists = editedCard.checklists.map(checklist => {
      if (checklist.id === checklistId) {
        return {
          ...checklist,
          items: [...checklist.items, {
            id: Date.now(),
            text: newChecklistItem,
            completed: false
          }]
        };
      }
      return checklist;
    });

    setEditedCard({
      ...editedCard,
      checklists: updatedChecklists
    });
    setNewChecklistItem('');
  };

  const toggleChecklistItem = (checklistId, itemId) => {
    const updatedChecklists = editedCard.checklists.map(checklist => {
      if (checklist.id === checklistId) {
        return {
          ...checklist,
          items: checklist.items.map(item =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          )
        };
      }
      return checklist;
    });

    setEditedCard({
      ...editedCard,
      checklists: updatedChecklists
    });
  };

  const assignUser = (user) => {
    const isAssigned = editedCard.assignedUsers?.some(u => u.id === user.id);
    if (isAssigned) {
      setEditedCard({
        ...editedCard,
        assignedUsers: editedCard.assignedUsers.filter(u => u.id !== user.id)
      });
    } else {
      setEditedCard({
        ...editedCard,
        assignedUsers: [...(editedCard.assignedUsers || []), user]
      });
    }
  };

  if (!isOpen || !card) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{editedCard.title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ✕
            </button>
          </div>

          <div className="space-y-6">
            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={editedCard.description || ''}
                onChange={(e) => setEditedCard({...editedCard, description: e.target.value})}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Add a more detailed description..."
              />
            </div>

            {/* Assigned Users */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Members</h3>
                <button
                  onClick={() => setShowUserSelector(!showUserSelector)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  Assign
                </button>
              </div>

              {showUserSelector && (
                <div className="mb-4 p-3 bg-gray-50 rounded-md">
                  <div className="grid grid-cols-2 gap-2">
                    {mockUsers.map((user) => {
                      const isAssigned = editedCard.assignedUsers?.some(u => u.id === user.id);
                      return (
                        <button
                          key={user.id}
                          onClick={() => assignUser(user)}
                          className={`flex items-center space-x-2 p-2 rounded text-left ${
                            isAssigned ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-200'
                          }`}
                        >
                          <div className="w-6 h-6 rounded-full bg-[#0079bf] flex items-center justify-center text-white text-xs font-medium">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm">{user.name}</span>
                          {isAssigned && <span className="text-blue-600">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {editedCard.assignedUsers?.map((user) => (
                  <div key={user.id} className="flex items-center space-x-2 bg-blue-100 px-3 py-1 rounded-full">
                    <div className="w-6 h-6 rounded-full bg-[#0079bf] flex items-center justify-center text-white text-xs font-medium">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm text-blue-800">{user.name}</span>
                    <button
                      onClick={() => assignUser(user)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Checklists */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Checklists</h3>

              {editedCard.checklists?.map((checklist) => (
                <div key={checklist.id} className="mb-4 p-4 bg-gray-50 rounded-md">
                  <h4 className="font-medium text-gray-800 mb-2">{checklist.title}</h4>
                  <div className="space-y-2">
                    {checklist.items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleChecklistItem(checklist.id, item.id)}
                          className="rounded"
                        />
                        <span className={`flex-1 ${item.completed ? 'line-through text-gray-500' : ''}`}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex space-x-2">
                    <input
                      type="text"
                      placeholder="Add an item..."
                      value={newChecklistItem}
                      onChange={(e) => setNewChecklistItem(e.target.value)}
                      className="flex-1 px-3 py-1 border border-gray-300 rounded text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addChecklistItem(checklist.id);
                        }
                      }}
                    />
                    <button
                      onClick={() => addChecklistItem(checklist.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Add a checklist..."
                  value={newChecklistTitle}
                  onChange={(e) => setNewChecklistTitle(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addChecklist();
                    }
                  }}
                />
                <button
                  onClick={addChecklist}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Add Checklist
                </button>
              </div>
            </div>
          </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-6 border-t">
            <button
              onClick={() => {
                onUpdateCard({ ...editedCard, archived: true });
                onClose();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Archive Card
            </button>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-[#0079bf] text-white rounded hover:bg-[#026aa7]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const mockLists = [
  { id: 1, title: 'To Do', position: 0 },
  { id: 2, title: 'In Progress', position: 1 },
  { id: 3, title: 'Done', position: 2 }
];

const mockCards = [
  {
    id: 1,
    title: 'Design the UI',
    description: 'Create wireframes and mockups for the new dashboard',
    list_id: 1,
    position: 0,
    archived: false,
    checklists: [
      {
        id: 1,
        title: 'Design Tasks',
        items: [
          { id: 1, text: 'Create wireframes', completed: true },
          { id: 2, text: 'Design mockups', completed: false },
          { id: 3, text: 'Get feedback', completed: false }
        ]
      }
    ],
    assignedUsers: [
      { id: 1, name: 'John Doe' },
      { id: 2, name: 'Jane Smith' }
    ]
  },
  {
    id: 2,
    title: 'Implement drag and drop',
    description: 'Add smooth drag and drop functionality',
    list_id: 2,
    position: 0,
    archived: false,
    checklists: [],
    assignedUsers: [{ id: 1, name: 'John Doe' }]
  },
  {
    id: 3,
    title: 'Add real-time saving',
    description: 'Save position changes immediately',
    list_id: 2,
    position: 1,
    archived: false,
    checklists: [
      {
        id: 2,
        title: 'Backend Tasks',
        items: [
          { id: 4, text: 'Create API endpoint', completed: true },
          { id: 5, text: 'Add position field', completed: true }
        ]
      }
    ],
    assignedUsers: []
  }
];

const mockUser = { id: 1, name: 'Demo User', email: 'demo@example.com' };

// Main Board Component
export default function Board() {
  const [lists, setLists] = useState([]);
  const [cards, setCards] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [backgroundImage, setBackgroundImage] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('backgroundImage');
    }
    return null;
  });
  const [user, setUser] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : mockUser;
    }
    return mockUser;
  });
  const router = useRouter();

  const API = 'http://localhost:5000';

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const loadData = useCallback(async () => {
    try {
      const [listsRes, cardsRes] = await Promise.all([
        axios.get(`${API}/lists`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }),
        axios.get(`${API}/cards`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
      ]);

      setLists(listsRes.data);
      setCards(cardsRes.data);
    } catch {
      // Use mock data for demonstration
      setLists(mockLists);
      setCards(mockCards);
      setUser(mockUser);
    }
  }, [API]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Handle card reordering within lists
    if (typeof activeId === 'number' && typeof overId === 'number') {
      const activeCard = cards.find(c => c.id === activeId);
      const overCard = cards.find(c => c.id === overId);

      if (!activeCard || !overCard) return;

      if (activeCard.list_id === overCard.list_id) {
        // Reorder within same list
        const listCards = cards.filter(c => c.list_id === activeCard.list_id)
          .sort((a, b) => a.position - b.position);
        const activeIndex = listCards.findIndex(c => c.id === activeId);
        const overIndex = listCards.findIndex(c => c.id === overId);

        const newListCards = [...listCards];
        const [removed] = newListCards.splice(activeIndex, 1);
        newListCards.splice(overIndex, 0, removed);

        const updatedListCards = newListCards.map((card, index) => ({
          ...card,
          position: index
        }));

        const newCards = cards.map(card => {
          const updated = updatedListCards.find(c => c.id === card.id);
          return updated || card;
        });

        setCards(newCards);
      } else {
        // Move between lists
        const updatedCard = { ...activeCard, list_id: overCard.list_id, position: 999 };
        setCards(cards.map(c => c.id === activeId ? updatedCard : c));
      }
    }
    // Handle list reordering
    else if (typeof activeId === 'string' && activeId.startsWith('list-') &&
             typeof overId === 'string' && overId.startsWith('list-')) {
      const activeListId = parseInt(activeId.replace('list-', ''));
      const overListId = parseInt(overId.replace('list-', ''));

      const activeIndex = lists.findIndex(l => l.id === activeListId);
      const overIndex = lists.findIndex(l => l.id === overListId);

      const newLists = [...lists];
      const [removed] = newLists.splice(activeIndex, 1);
      newLists.splice(overIndex, 0, removed);

      const updatedLists = newLists.map((list, index) => ({
        ...list,
        position: index
      }));

      setLists(updatedLists);
    }
  };

  const handleCardClick = (card) => {
    router.push('/?card=' + card.id, undefined, { shallow: true });
    setSelectedCard(card);
    setIsModalOpen(true);
  };

  const handleUpdateCard = async (updatedCard) => {
    setCards(prevCards => prevCards.map(c => c.id === updatedCard.id ? updatedCard : c));
    setSelectedCard(updatedCard);
  };

  const handleAddCard = async (listId) => {
    const title = prompt('Enter card title:');
    if (!title) return;

    const newCard = {
      id: Date.now(),
      title,
      list_id: listId,
      position: cards.filter(c => c.list_id === listId).length,
      archived: false,
      description: '',
      checklists: [],
      assignedUsers: []
    };

    setCards(prevCards => [...prevCards, newCard]);
  };

  const handleAddList = () => {
    const title = prompt('Enter list title:');
    if (!title) return;

    const newList = {
      id: Date.now(),
      title,
      position: lists.length
    };

    setLists(prevLists => [...prevLists, newList]);
  };

  const handleEditList = (listId) => {
    const list = lists.find(l => l.id === listId);
    if (!list) return;

    const newTitle = prompt('Edit list title:', list.title);
    if (!newTitle || newTitle === list.title) return;

    setLists(prevLists => prevLists.map(l => l.id === listId ? { ...l, title: newTitle } : l));
  };

  const handleDeleteList = (listId) => {
    if (!window.confirm('Are you sure you want to delete this list? All cards in this list will also be deleted.')) return;

    setLists(prevLists => prevLists.filter(l => l.id !== listId));
    setCards(prevCards => prevCards.filter(c => c.list_id !== listId));
  };

  const handleSendInvite = () => {
    if (!inviteEmail.trim()) return;

    // Mock invitation sending
    alert(`Invitation sent to ${inviteEmail}`);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const handleBackgroundUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          setBackgroundImage(e.target.result);
          localStorage.setItem('backgroundImage', e.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedCardFromQuery = useMemo(() => {
    const rawCardId = router.query.card;
    const cardIdValue = Array.isArray(rawCardId) ? rawCardId[0] : rawCardId;
    if (!cardIdValue) return null;

    const parsedCardId = Number(cardIdValue);
    if (Number.isNaN(parsedCardId)) return null;

    return cards.find(c => c.id === parsedCardId) || null;
  }, [router.query.card, cards]);

  const displayedCard = selectedCardFromQuery || selectedCard;
  const isCardModalOpen = Boolean(displayedCard) && (Boolean(selectedCardFromQuery) || isModalOpen);

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'linear-gradient(135deg, #0079bf 0%, #026aa7 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Header */}
      <header className="bg-[#026aa7] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-md">
                <span className="text-[#026aa7] font-bold text-xl">B</span>
              </div>
              <h1 className="text-white text-xl font-semibold">Bethesda Schedule</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-white text-sm">{user.name}</span>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="px-3 py-1 text-sm text-white hover:bg-white hover:bg-opacity-20 rounded"
              >
                Invite User
              </button>
              <label className="px-3 py-1 text-sm text-white hover:bg-white hover:bg-opacity-20 rounded cursor-pointer">
                Change Background
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBackgroundUpload}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => {
                  setBackgroundImage(null);
                  localStorage.removeItem('backgroundImage');
                }}
                className="px-3 py-1 text-sm text-white hover:bg-white hover:bg-opacity-20 rounded"
              >
                Reset Background
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  router.push('/login');
                }}
                className="px-3 py-1 text-sm text-white hover:bg-white hover:bg-opacity-20 rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Board */}
      <div className="p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-16 space-x-6 overflow-x-auto pb-6 pr-6">
            <SortableContext
              items={lists.map(l => `list-${l.id}`)}
              strategy={horizontalListSortingStrategy}
            >
              {lists.map((list) => (
                <List
                  key={list.id}
                  list={list}
                  cards={cards.filter(c => c.list_id === list.id && !c.archived).sort((a, b) => a.position - b.position)}
                  onCardClick={handleCardClick}
                  onAddCard={handleAddCard}
                  onEditList={handleEditList}
                  onDeleteList={handleDeleteList}
                />
              ))}
            </SortableContext>

            {/* Add List Button */}
            <div className="bg-[#ebecf0] p-3 rounded-md w-80 flex-shrink-0 shadow-md">
              <button
                onClick={handleAddList}
                className="w-full p-2 text-left text-gray-700 hover:bg-gray-200 rounded text-sm font-medium transition-colors"
              >
                + Add another list
              </button>
            </div>
          </div>

          <DragOverlay>
            {activeId ? (
              activeId.toString().includes('list-') ? (
                <div className="bg-[#ebecf0] p-3 rounded-md w-80 shadow-lg opacity-90">
                  <h3 className="font-semibold text-gray-800">
                    {lists.find(l => `list-${l.id}` === activeId)?.title}
                  </h3>
                </div>
              ) : (
                <div className="bg-white p-3 rounded-md shadow-lg border border-gray-200 opacity-90">
                  <h4 className="font-medium text-gray-900">
                    {cards.find(c => c.id === activeId)?.title}
                  </h4>
                </div>
              )
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Card Modal */}
      <CardModal
        card={displayedCard}
        isOpen={isCardModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedCard(null);
          if (router.query.card) {
            router.push('/', undefined, { shallow: true });
          }
        }}
        onUpdateCard={handleUpdateCard}
      />

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Invite User</h2>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="user@example.com"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowInviteModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendInvite}
                    className="px-4 py-2 bg-[#0079bf] text-white rounded hover:bg-[#026aa7]"
                  >
                    Send Invitation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
