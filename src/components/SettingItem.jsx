function SettingItem({ title, description, onClick }) {
  return (
    <button className="setting-item" type="button" aria-label={`${title} settings`} onClick={onClick}>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
    </button>
  );
}

export default SettingItem;
