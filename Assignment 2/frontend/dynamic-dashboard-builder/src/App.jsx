import './App.css'

function App() {

  return (
    <>
      <div className='h-screen flex'>
        <div className='h-full w-1/4 bg-gray-100 p-3 border-r border-gray-400'>
          <h1 className='mb-4 text-2xl text-center font-bold'>Dynamic Builder</h1>
          <div className='flex flex-col gap-2'>
            {
              ["Text", "Images", "Graphs"]
                .map(text => {
                  return <div className='px-2 py-1 w-full hover:bg-gray-200 rounded'>{text}</div>
                })
            }
          </div>
        </div>
        <div className='h-full w-3/4 p-3'>
          <div className='border border-gray-400 rounded h-full'>

          </div>
        </div>
      </div>
    </>
  )
}

export default App
