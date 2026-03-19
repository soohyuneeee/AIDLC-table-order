import React from 'react';
import { TableInfo, TableSummary } from '../../types';

interface Props {
  table: TableInfo;
  summary?: TableSummary;
  isHighlighted: boolean;
  onClick: () => void;
}

const TableCard: React.FC<Props> = ({ table, summary, isHighlighted, onClick }) => {
  const hasSession = summary && summary.session_id !== null && summary.order_count > 0;

  return (
    <div
      className={`table-card ${hasSession ? 'active' : 'empty'} ${isHighlighted ? 'highlighted' : ''}`}
      onClick={onClick}
      data-testid={`table-card-${table.id}`}
    >
      <div className="table-number">테이블 {table.table_number}</div>
      {hasSession ? (
        <>
          <div className="table-orders">주문 {summary!.order_count}건</div>
          <div className="table-amount">{summary!.total_amount.toLocaleString()}원</div>
        </>
      ) : (
        <div className="table-empty-label">비어있음</div>
      )}
    </div>
  );
};

export default TableCard;
