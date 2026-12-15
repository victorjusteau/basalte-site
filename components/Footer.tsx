export default function Footer() {
  return (
    <>
      <div className="w wm" aria-hidden="true"><div>Basalte</div></div>
      <footer className="ft">
        <div className="w">
          <span>© {new Date().getFullYear()} Basalte Construction</span>
          <span>Entreprise fictive, site de démonstration. Photos générées par IA.</span>
        </div>
      </footer>
    </>
  );
}
