interface TableProps {
  children: React.ReactNode
}

export function Table({ children }: TableProps) {
  return (
    <div className="table-wrapper">
      <table className="table">
        {children}
      </table>
    </div>
  )
}






