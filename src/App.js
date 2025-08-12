import './App.css'

import Loader from 'react-loader-spinner'

import {Component} from 'react'

import Header from './Header'

import DishCategoryTab from './DishCategoryTab'

import DishItem from './DishItem'

const diffStates = {
  inProgress: 'LOADING',
  success: 'SUCCESS',
  fail: 'FAILURE',
}

class App extends Component {
  state = {
    status: diffStates.inProgress,
    activeTabId: '11',
    data: [],
    dishQuantities: {},
  }

  onChangeActiveTab = id => {
    this.setState({activeTabId: id})
  }

  componentDidMount = async () => {
    try {
      const response = await fetch(
        'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details',
      )
      const dataResponse = await response.json()

      this.setState({status: diffStates.success, data: dataResponse})
    } catch (error) {
      this.setState({status: diffStates.fail})
    }
  }

  renderLoader = () => (
    <div className='loader-container'>
      <Loader type='ThreeDots' color='#0b69ff' height='50' width='50' />
    </div>
  )

  onIncrease = dishId => {
    this.setState(prevState => ({
      dishQuantities: {
        ...prevState.dishQuantities,
        [dishId]: (prevState.dishQuantities[dishId] || 0) + 1,
      },
    }))
  }

  onDecrease = dishId => {
    this.setState(prevState => {
      const currentCount = prevState.dishQuantities[dishId] || 0
      if (currentCount <= 0) return null
      return {
        dishQuantities: {
          ...prevState.dishQuantities,
          [dishId]: currentCount - 1,
        },
      }
    })
  }

  getCartCount = () => {
    const {dishQuantities} = this.state
    return Object.values(dishQuantities).reduce((sum, qty) => sum + qty, 0)
  }

  renderSuccessView = () => {
    const {data, activeTabId, count, dishQuantities} = this.state
    console.log(dishQuantities)
    const tableMenuData = data[0].table_menu_list
    const currentActiveTabDishes = tableMenuData.filter(
      each => each.menu_category_id === activeTabId,
    )
    const updatedTableMenuData = tableMenuData.map(each => ({
      categoryDishes: each.category_dishes,
      menuCategory: each.menu_category,
      menuCategoryId: each.menu_category_id,
      menuCategoryImage: each.menu_category_image,
    }))
    const updatedActiveTabDishes = {
      categoryDishes: currentActiveTabDishes[0].category_dishes,
      menuCategory: currentActiveTabDishes[0].menu_category,
      menuCategoryId: currentActiveTabDishes[0].menu_category_id,
    }

    const dishesArray = updatedActiveTabDishes.categoryDishes
    const updatedDishesArray = dishesArray.map(dish => ({
      addonCat: dish.addonCat,
      dishAvailability: dish.dish_Availability,
      dishCalories: dish.dish_calories,
      dishCurrency: dish.dish_currency,
      dishDescription: dish.dish_description,
      dishId: dish.dish_id,
      dishImage: dish.dish_image,
      dishName: dish.dish_name,
      dishPrice: dish.dish_price,
    }))

    return (
      <>
        <Header count={this.getCartCount()} data={data} />
        <div className='dish-item-category-div'>
          <ul className='tabs-container'>
            {updatedTableMenuData.map(each => (
              <DishCategoryTab
                key={each.menuCategoryId}
                isActiveTab={each.menuCategoryId === activeTabId}
                menuData={each}
                onChangeTabId={this.onChangeActiveTab}
              />
            ))}
          </ul>
        </div>
        <ul className='dish-items-containers'>
          {updatedDishesArray.map(each => (
            <DishItem
              count={count}
              dish={each}
              key={each.dishId}
              count={dishQuantities[each.dishId] || 0}
              onIncreaseCount={() => this.onIncrease(each.dishId)}
              onDecreaseCount={() => this.onDecrease(each.dishId)}
            />
          ))}
        </ul>
      </>
    )
  }

  renderDiffViews = () => {
    const {status} = this.state
    switch (status) {
      case diffStates.inProgress:
        return this.renderLoader()
      case diffStates.success:
        return this.renderSuccessView()
      case diffStates.fail:
        return <h1 className='failure-mesg'>Failed To Load...</h1>
      default:
        return null
    }
  }

  render() {
    return <div className='home-main-container'>{this.renderDiffViews()}</div>
  }
}

export default App
