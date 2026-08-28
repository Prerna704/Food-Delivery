import React, { useState } from 'react'
import './Home.css'
import Header from '../../components/Header/Header'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay'
import AppDownload from '../../components/AppDownload/AppDownload'

const Home = () => {
  const [category,setCategory]=useState("All");
  const [diet, setDiet] = useState("All");
  const [selectedFood, setSelectedFood] = useState(null);
  return (
    <div>
      <Header/>
      <ExploreMenu category={category} setCategory={setCategory} diet={diet} setDiet={setDiet} />
      <FoodDisplay category={category} diet={diet} selectedFood={selectedFood} setSelectedFood={setSelectedFood}/>
      <AppDownload/>
    </div>
  )
}

export default Home
