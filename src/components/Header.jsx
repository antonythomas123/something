const Header = ({ icon, onClick }) => {
  return (
    <div>
      {icon && onClick ? (
        <button type="button" onClick={onClick} aria-label={icon}>
          {icon}
        </button>
      ) : icon}
    </div>
  )
}

export default Header
