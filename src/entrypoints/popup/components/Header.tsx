export function Header() {
  return (
    <header className="popup-header">
      <img src={browser.runtime.getURL('/icons/128.png')} alt="Cheese-PIP extension logo" />
      <div>
        <h1>Cheese-PIP</h1>
        <span>v{__APP_VERSION__}</span>
      </div>
    </header>
  )
}
