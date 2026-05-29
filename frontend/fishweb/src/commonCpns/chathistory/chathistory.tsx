import { useEffect, useState } from 'react';
import './chathistory.scss';
import { Input, Button, Avatar, List } from '@arco-design/web-react';
import {
  IconEdit,
  IconDelete,
  IconDown,
  IconLoading,
  IconCheck,
  IconClose,
  IconShrink,
  IconFullscreen,
  IconPlus,
  IconMoreVertical,
} from '@arco-design/web-react/icon';

const API_BASE = 'http://localhost:8000';

interface SessionItem {
  id: string;
  title: string;
  created_at: string;
  user_id: string;
  deleted?: boolean;
  isEditing?: boolean;
}

const ChatHistory = ({ chatState, dispatch }: any) => {
  const { isShrink } = chatState;
  const [dataSource, setDataSource] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [editedTitle, setEditedTitle] = useState('');
  const [chatWidth, setChatWidth] = useState(450);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions/`);
      if (res.ok) {
        const data: SessionItem[] = await res.json();
        setDataSource(data.map((s) => ({ ...s, deleted: false, isEditing: false })));
      }
    } catch {
      setDataSource([]);
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  };

  const toggleChatSize = () => {
    dispatch({ type: 'TOGGLE_SHRINK' });
    const chatHistDiv = document.querySelector('.chathist');
    chatHistDiv?.classList.add('chat-width-transition');
    setChatWidth(isShrink ? 1068 : 450);
  };

  const handleEditTitle = (index: number) => {
    const newDataSource = [...dataSource];
    newDataSource[index].isEditing = true;
    setEditedTitle(newDataSource[index].title);
    setSelectedRow(index);
    setDataSource(newDataSource);
  };

  const handleSaveTitle = async (index: number) => {
    const newDataSource = [...dataSource];
    const session = newDataSource[index];
    newDataSource[index].title = editedTitle;
    newDataSource[index].isEditing = false;
    setDataSource(newDataSource);
    setSelectedRow(null);
    try {
      await fetch(`${API_BASE}/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editedTitle }),
      });
    } catch {}
  };

  const handleDeleteRow = (index: number) => {
    const newDataSource = [...dataSource];
    newDataSource[index].deleted = true;
    newDataSource[index].title = 'Delete this record?';
    setDataSource(newDataSource);
    setTimeout(() => setSelectedRow(null), 0);
  };

  const handleConfirmDelete = async (index: number) => {
    const session = dataSource[index];
    const newDataSource = [...dataSource];
    newDataSource.splice(index, 1);
    setDataSource(newDataSource);
    setTimeout(() => setSelectedRow(null), 0);
    try {
      await fetch(`${API_BASE}/sessions/${session.id}`, { method: 'DELETE' });
    } catch {}
  };

  const handleCancelDelete = (index: number) => {
    const newDataSource = [...dataSource];
    newDataSource[index].deleted = false;
    setDataSource(newDataSource);
  };

  const handleSelectRow = (index: number) => {
    setSelectedRow(index);
  };

  const handleNewSession = async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Session', user_id: 'admin' }),
      });
      if (res.ok) {
        const session: SessionItem = await res.json();
        setDataSource((prev) => [...prev, { ...session, deleted: false, isEditing: false }]);
      }
    } catch {}
  };

  const render = (actions: any, item: SessionItem, index: number) => (
    <List.Item
      key={item.id}
      actions={actions}
      className={`list-item ${index === selectedRow ? 'selected' : ''} ${
        item.deleted ? 'deleted' : ''
      }`}
      onClick={() => handleSelectRow(index)}
    >
      <List.Item.Meta
        avatar={
          item.deleted ? (
            <Avatar shape="circle" style={{ background: 'red' }}>
              <IconDelete />
            </Avatar>
          ) : (
            <Avatar shape="circle">A</Avatar>
          )
        }
        title={
          item.isEditing ? (
            <Input
              disabled={false}
              value={editedTitle}
              onChange={(val) => setEditedTitle(val)}
            />
          ) : (
            item.title
          )
        }
        description={item.isEditing ? '' : formatDate(item.created_at)}
      />

      {index === selectedRow && !item.deleted ? (
        <div className="icongro">
          {item.isEditing ? (
            <div className="deleteIcon">
              <span
                className="list-demo-actions-icon adjustaa"
                onClick={() => handleSaveTitle(index)}
              >
                <IconCheck />
              </span>
            </div>
          ) : (
            <span
              className="list-demo-actions-icon"
              onClick={() => handleEditTitle(index)}
            >
              <IconEdit />
            </span>
          )}
          {item.isEditing ? (
            <div className="deleteIconb">
              <span
                className="list-demo-actions-icon adjustbb"
                onClick={() => handleSaveTitle(index)}
              >
                <IconClose />
              </span>
            </div>
          ) : (
            <span
              className="list-demo-actions-icon"
              onClick={() => handleDeleteRow(index)}
            >
              <IconDelete />
            </span>
          )}
        </div>
      ) : (
        <div>
          {item.deleted && (
            <div className="deleteIconn">
              <span
                className="list-demo-actions-icon"
                onClick={() => handleConfirmDelete(index)}
              >
                <IconCheck />
              </span>
              <span className="list-demo-actions-icon">
                <IconClose onClick={() => handleCancelDelete(index)} />
              </span>
            </div>
          )}
        </div>
      )}
    </List.Item>
  );

  const footer = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        marginBottom: '10px',
      }}
      onClick={() => {
        setLoading(true);
        fetchSessions().finally(() => setLoading(false));
      }}
    >
      {loading ? (
        <span style={{ color: 'var(--color-text-3)' }}>
          <IconLoading style={{ marginRight: 8, color: 'rgb(var(--arcoblue-6))' }} />
          loading...
        </span>
      ) : (
        <span className="list-demo-actions-button" tabIndex={0}>
          Refresh
          <IconDown style={{ marginLeft: 8 }} />
        </span>
      )}
    </div>
  );

  return (
    <div className="chathisbox">
      <div className="chathist" style={{ width: chatWidth }}>
        <div className="boxheader">
          <div className="btncon">
            <Button shape="circle" type="secondary" icon={<IconClose />} />
            {isShrink ? (
              <Button
                shape="circle"
                type="secondary"
                icon={<IconFullscreen />}
                onClick={toggleChatSize}
              />
            ) : (
              <Button
                shape="circle"
                type="secondary"
                icon={<IconShrink />}
                onClick={toggleChatSize}
              />
            )}
          </div>
          Chat History
          <div className="btncon">
            <Button shape="circle" type="secondary" icon={<IconMoreVertical />} />
            <Button
              shape="circle"
              type="secondary"
              icon={<IconPlus />}
              onClick={handleNewSession}
            />
          </div>
        </div>
        <div className="boxlist">
          <List
            className="list-demo-actions"
            style={{ width: chatWidth }}
            dataSource={dataSource}
            render={render.bind(null, [])}
            footer={footer}
          />
        </div>
      </div>
    </div>
  );
};
export { ChatHistory };
