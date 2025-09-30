import { Shield } from "lucide-react"
import Image from "next/image"
interface GovernmentHeaderProps {
  title?: string
  subtitle?: string
}

export function GovernmentHeader({ title = "Sehat Sarthi", subtitle = "Government of India" }: GovernmentHeaderProps) {
  return (
    <header className="bg-white border-b-4 border-orange-500 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-blue-900">{title}</h1>
              <p className="text-sm text-gray-600">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-500 rounded-full" title="Saffron"></div>
            <div className="w-8 h-8 bg-white border-2 border-blue-900 rounded-full" title="White"></div>
            <div className="w-8 h-8 bg-green-600 rounded-full" title="Green"></div>
            {/* <div><Image src="https://Sehat Sarthi.mohfw.gov.in/assets/images/mohfw.svg"
                        width={150}
                        height={150}
                        alt="Picture of the author"/>
            </div> */}
          </div>
        </div>
      </div>
    </header>
  )
}
