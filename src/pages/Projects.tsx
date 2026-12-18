import { useSearchParams } from "react-router-dom";
import ProductCarousel from "@/components/ProductCarousel";

const Projects = () => {
  const [params] = useSearchParams();
  const product = params.get("product");
  return <ProductCarousel key={product} detailed product={product} />;
};

export default Projects;
