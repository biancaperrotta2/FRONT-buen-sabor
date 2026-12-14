import { Footer } from "../components/Footer";
import ContenedorMenu from "../components/ContenedorMenu";
import Header from "../components/Header";

export const MenuPage = () => {
  return (
    <div className="w-full">
      <Header />

      <section className="pt-24 relative min-h-screen bg-carbon">

        <div className="relative z-10">
          <ContenedorMenu />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MenuPage;
