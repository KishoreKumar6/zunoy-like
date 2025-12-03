import { useDispatch, useSelector } from "react-redux";
import { incrementCount } from "../redux/slices/count";

export const Count = () => {
  const dispatch = useDispatch();
  const count = useSelector((state) => state.count);

  const handleIncrement = (count = 1) => {
    console.log(count);
    dispatch(incrementCount(count));
  };

  return (
    <div className="flex gap-10 ">
      <p>Count : {count}</p>
      <button onClick={() => handleIncrement()}>Increment by 1</button>
      <button onClick={() => handleIncrement(2)}>Increment by 2</button>
      <button>Decrement</button>
    </div>
  );
};
