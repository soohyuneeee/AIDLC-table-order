import React from 'react';
import '../../styles/customer.css';

interface BonusItem {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
}

interface MatchedCombo {
  combo_id: number;
  combo_name: string;
  bonus_item: BonusItem;
  bonus_price: number;
}

interface Props {
  combo: MatchedCombo;
  onAdd: (menuItemId: number, name: string, price: number) => void;
  onDismiss: () => void;
}

const SecretComboReveal: React.FC<Props> = ({ combo, onAdd, onDismiss }) => (
  <div className="combo-overlay" data-testid="combo-reveal">
    <div className="combo-dialog">
      <div className="combo-sparkle">✨</div>
      <h2>비밀 콤보 발견!</h2>
      <p className="combo-name">{combo.combo_name}</p>
      <div className="combo-bonus">
        {combo.bonus_item.image_url && (
          <img src={combo.bonus_item.image_url} alt={combo.bonus_item.name} className="combo-image" />
        )}
        <h3>{combo.bonus_item.name}</h3>
        <p className="combo-price">
          <span className="original-price">{combo.bonus_item.price.toLocaleString()}원</span>
          <span className="special-price">{combo.bonus_price.toLocaleString()}원</span>
        </p>
      </div>
      <div className="combo-actions">
        <button className="btn-dismiss" onClick={onDismiss} data-testid="combo-dismiss">괜찮아요</button>
        <button className="btn-add-bonus" onClick={() => onAdd(combo.bonus_item.id, combo.bonus_item.name, combo.bonus_price)} data-testid="combo-add">
          장바구니에 추가!
        </button>
      </div>
    </div>
  </div>
);

export default SecretComboReveal;
